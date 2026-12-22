import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    createRow,
    loadRows,
    nowText,
    readId,
    readText,
    requireDataSource,
    updateRow,
    type Row,
} from './rows.js';
import { register_mela } from './register_mela.js';
import {
    PAYLOAD_RETURN,
    currentWorker,
    paginate,
    rowsForWorker,
    saveWorkerPatch,
    workerIdOf,
} from './worker_context.js';

const listWorkerJobsDefinition: FunctionDefinition = {
    function_name: 'list_worker_jobs',
    function_description: 'List employer demand as jobs for the worker.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'page', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'limit', attribute_data_type: 'string', order: 4 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const getWorkerJobDefinition: FunctionDefinition = {
    function_name: 'get_worker_job',
    function_description: 'Return one job and the worker interest flag.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'job_id', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const saveWorkerJobInterestDefinition: FunctionDefinition = {
    function_name: 'save_worker_job_interest',
    function_description: 'Mark the signed-in worker interested in a job.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'job_id', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const getWorkerJobMelaDefinition: FunctionDefinition = {
    function_name: 'get_worker_job_mela',
    function_description: 'Return the job mela and whether the worker registered.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const registerWorkerJobMelaDefinition: FunctionDefinition = {
    function_name: 'register_worker_job_mela',
    function_description:
        'Register the signed-in worker at the job mela. Staff signup stays on register_mela.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        {
            attribute_name: 'preferred_employers',
            attribute_data_type: 'string',
            order: 3,
        },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const getWorkerOfferDefinition: FunctionDefinition = {
    function_name: 'get_worker_offer',
    function_description: 'Return the current job offer for the worker.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const saveWorkerOfferDefinition: FunctionDefinition = {
    function_name: 'save_worker_offer',
    function_description:
        'Accept, decline, or book training on the worker offer.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'action', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

async function list_worker_jobs(args: {
    dataSource: unknown;
    current_user_email: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const jobs = await jobCards(dataSource, worker);
    const page = paginate({
        items: jobs,
        page: args.page,
        limit: args.limit,
    });

    return {
        jobs: page.items,
        pagination: page.pagination,
    };
}

async function get_worker_job(args: {
    dataSource: unknown;
    current_user_email: unknown;
    job_id: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const jobs = await jobCards(dataSource, worker);
    const jobId = readText({ job_id: args.job_id }, 'job_id');
    const match = jobs.find(function sameJob(row) {
        return String(row.id) === jobId || readText(row, 'code') === jobId;
    });

    if (!match) {
        throw new Error(`Job ${jobId} was not found`);
    }

    return { job: match };
}

async function save_worker_job_interest(args: {
    dataSource: unknown;
    current_user_email: unknown;
    job_id: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const detail = await get_worker_job(args);
    const job = detail.job as Row;

    await createRow(dataSource, 'job_interest', {
        worker_id: workerIdOf(worker),
        employer_demand_id: Number(job.id) || 0,
        demand_code: readText(job, 'code'),
        status: 'interested',
        updated_at: nowText(),
    });

    return get_worker_job(args);
}

async function get_worker_job_mela(args: {
    dataSource: unknown;
    current_user_email: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const melas = await loadRows(dataSource, 'job_mela');
    const placements = await rowsForWorker(
        dataSource,
        'placement',
        workerIdOf(worker),
    );
    const mela = melas[0] ?? null;

    return {
        mela,
        registered: placements.length > 0,
        placement: placements[0] ?? null,
    };
}

async function register_worker_job_mela(args: {
    dataSource: unknown;
    current_user_email: unknown;
    preferred_employers: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const melas = await loadRows(dataSource, 'job_mela');
    const mela = melas[0];

    if (!mela) {
        throw new Error('No job mela is open');
    }

    await register_mela({
        dataSource,
        job_mela_id: readId(mela, 'job_mela_id'),
        worker_id: workerIdOf(worker),
        preferred_employers:
            readText(
                { preferred_employers: args.preferred_employers },
                'preferred_employers',
            ) || 'Any',
    });

    return get_worker_job_mela(args);
}

async function get_worker_offer(args: {
    dataSource: unknown;
    current_user_email: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const placements = await rowsForWorker(
        dataSource,
        'placement',
        workerIdOf(worker),
    );
    const offer =
        placements.find(function offered(row) {
            const status = readText(row, 'status');

            return status === 'offered' || status === 'accepted';
        }) ??
        placements[0] ??
        null;

    return {
        offer,
        status: readText(worker, 'offer_status') || 'pending',
    };
}

async function save_worker_offer(args: {
    dataSource: unknown;
    current_user_email: unknown;
    action: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const current = await get_worker_offer(args);
    const offer = current.offer as Row | null;
    const action = readText({ action: args.action }, 'action');

    if (!offer) {
        throw new Error('No job offer is waiting');
    }

    const placementId = readId(offer, 'placement_id');
    let status = 'offered';
    let offerStatus = 'pending';

    if (action === 'accept') {
        status = 'accepted';
        offerStatus = 'accepted';
    }

    if (action === 'decline') {
        status = 'declined';
        offerStatus = 'declined';
    }

    if (action === 'train') {
        status = 'training';
        offerStatus = 'training';
    }

    await updateRow(dataSource, 'placement', placementId, { status });
    await saveWorkerPatch(dataSource, worker, { offer_status: offerStatus });

    return get_worker_offer(args);
}

async function jobCards(
    dataSource: Parameters<typeof currentWorker>[0],
    worker: Row,
): Promise<Row[]> {
    const demands = await loadRows(dataSource, 'employer_demand');
    const interests = await rowsForWorker(
        dataSource,
        'job_interest',
        workerIdOf(worker),
    );
    const jobs: Row[] = [];

    for (const demand of demands) {
        const demandId = readId(demand, 'employer_demand_id');

        jobs.push({
            id: demandId,
            code: readText(demand, 'demand_code'),
            employer: readText(demand, 'employer'),
            worksite: readText(demand, 'worksite'),
            trade: readText(demand, 'trade'),
            wage: readText(demand, 'wage'),
            district: readText(demand, 'district'),
            positions: readId(demand, 'positions'),
            interested: hasInterest(interests, demandId),
        });
    }

    return jobs;
}

function hasInterest(interests: Row[], demandId: number): boolean {
    for (const interest of interests) {
        if (readId(interest, 'employer_demand_id') === demandId) {
            return true;
        }
    }

    return false;
}

export {
    get_worker_job,
    get_worker_job_mela,
    get_worker_offer,
    getWorkerJobDefinition,
    getWorkerJobMelaDefinition,
    getWorkerOfferDefinition,
    list_worker_jobs,
    listWorkerJobsDefinition,
    register_worker_job_mela,
    registerWorkerJobMelaDefinition,
    save_worker_job_interest,
    save_worker_offer,
    saveWorkerJobInterestDefinition,
    saveWorkerOfferDefinition,
};
