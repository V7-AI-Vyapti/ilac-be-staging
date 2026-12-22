import type { FunctionDefinition } from '@vyapti/core/function-library';
import { readText, requireDataSource, type Row } from './rows.js';
import {
    PAYLOAD_RETURN,
    currentWorker,
    flagOn,
    paginate,
    rowsForWorker,
    saveWorkerPatch,
    workerIdOf,
} from './worker_context.js';

const listWorkerRequestsDefinition: FunctionDefinition = {
    function_name: 'list_worker_requests',
    function_description:
        'List the signed-in worker cases assembled from staff and worker rows.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'tab', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'page', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'limit', attribute_data_type: 'string', order: 5 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const getWorkerRequestDefinition: FunctionDefinition = {
    function_name: 'get_worker_request',
    function_description: 'Return one case for the signed-in worker.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'request_id', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const confirmWorkerRequestDefinition: FunctionDefinition = {
    function_name: 'confirm_worker_request',
    function_description:
        'Confirm scholarship receipt on one worker request.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'request_id', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

async function list_worker_requests(args: {
    dataSource: unknown;
    current_user_email: unknown;
    tab: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const requests = await assembleRequests(dataSource, worker);
    const counts = countGroups(requests);
    const tab = readText({ tab: args.tab }, 'tab') || 'all';
    const filtered = filterTab(requests, tab);
    const page = paginate({
        items: filtered,
        page: args.page,
        limit: args.limit,
    });

    return {
        requests: page.items,
        counts,
        pagination: page.pagination,
    };
}

async function get_worker_request(args: {
    dataSource: unknown;
    current_user_email: unknown;
    request_id: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const requests = await assembleRequests(dataSource, worker);
    const requestId = readText({ request_id: args.request_id }, 'request_id');
    const match = requests.find(function sameId(row) {
        return readText(row, 'id') === requestId;
    });

    if (!match) {
        throw new Error(`Request ${requestId} was not found`);
    }

    return { request: match };
}

async function confirm_worker_request(args: {
    dataSource: unknown;
    current_user_email: unknown;
    request_id: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);

    await saveWorkerPatch(dataSource, worker, {
        scholarship_confirmed: 'yes',
    });

    return get_worker_request(args);
}

async function assembleRequests(
    dataSource: Parameters<typeof currentWorker>[0],
    worker: Row,
): Promise<Row[]> {
    const workerId = workerIdOf(worker);
    const requests: Row[] = [];
    const provisionalId = readText(worker, 'provisional_id');
    const approved = flagOn(worker, 'registration_approved');
    const verified = flagOn(worker, 'registration_verified');

    requests.push({
        id: provisionalId,
        ic: 'badge',
        t: 'ILAC registration (provisional)',
        who: 'You',
        st: verified
            ? ['ILAC registration confirmed', 'ok']
            : approved
              ? ['Waiting for Coordinator', 'info']
              : ['Waiting for your approval', 'warn'],
        act: !approved,
        appr: 'reg',
        grp: verified ? 'done' : approved ? 'prog' : 'act',
        upd: '17 Dec 2026',
        tl: [
            [
                'done',
                'Recorded by Field Staff',
                readText(worker, 'address'),
            ],
            [
                approved ? 'done' : 'cur',
                'Approved by you with Aadhaar OTP',
                approved ? 'Approved' : 'Waiting – link sent by SMS',
            ],
            [
                verified ? 'done' : '',
                'Verified by Coordinator',
                verified ? 'Confirmed' : 'Within 30 days',
            ],
        ],
    });

    const referrals = await rowsForWorker(dataSource, 'referral', workerId);

    for (const referral of referrals) {
        const closed = readText(referral, 'clock_status') === 'closed';

        requests.push({
            id: readText(referral, 'referral_code') || String(referral.referral_id),
            ic: 'volunteer_activism',
            t: readText(referral, 'scheme_name'),
            who: readText(referral, 'dependent_name') || 'You',
            st: closed ? ['Closed', 'ok'] : ['In progress', 'info'],
            act: false,
            grp: closed ? 'done' : 'prog',
            upd: readText(referral, 'opened_at'),
            tl: [
                ['done', 'Referral opened by Field Staff', readText(referral, 'opened_at')],
                [closed ? 'done' : 'cur', 'Department processing', readText(referral, 'due_at')],
            ],
        });
    }

    await pushOwned(dataSource, workerId, requests, {
        entity: 'profile_correction',
        idKey: 'correction_code',
        title: 'Profile correction',
        icon: 'badge',
    });
    await pushOwned(dataSource, workerId, requests, {
        entity: 'family_member_request',
        idKey: 'request_code',
        title: 'Add a family member',
        icon: 'family_restroom',
    });
    await pushOwned(dataSource, workerId, requests, {
        entity: 'family_visit_request',
        idKey: 'request_code',
        title: 'Field visit',
        icon: 'home',
    });
    await pushOwned(dataSource, workerId, requests, {
        entity: 'grievance',
        idKey: 'grievance_code',
        title: 'Grievance',
        icon: 'report',
    });
    await pushOwned(dataSource, workerId, requests, {
        entity: 'referral_ask',
        idKey: 'ask_code',
        title: 'Ask Field Staff for a referral',
        icon: 'volunteer_activism',
    });

    const placements = await rowsForWorker(dataSource, 'placement', workerId);

    for (const placement of placements) {
        requests.push({
            id: readText(placement, 'token') || String(placement.placement_id),
            ic: 'work',
            t: 'Job mela registration',
            who: 'You',
            st: [readText(placement, 'status') || 'registered', 'info'],
            act: readText(placement, 'status') === 'offered',
            grp: readText(placement, 'status') === 'offered' ? 'act' : 'prog',
            upd: '',
            tl: [['done', 'Registered at the job mela', readText(placement, 'token')]],
        });
    }

    const counselling = await rowsForWorker(dataSource, 'counselling', workerId);

    for (const session of counselling) {
        requests.push({
            id: `CNS-${String(session.counselling_id ?? '')}`,
            ic: 'psychology',
            t: 'Counselling',
            who: 'You',
            st: [readText(session, 'status') || 'Scheduled', 'info'],
            act: false,
            grp: 'prog',
            upd: readText(session, 'follow_up'),
            tl: [['cur', 'Counselling session', readText(session, 'follow_up')]],
        });
    }

    if (!flagOn(worker, 'scholarship_confirmed')) {
        requests.push({
            id: 'SCH-NTR-0001',
            ic: 'school',
            t: 'Scholarship receipt',
            who: 'You',
            st: ['Confirm receipt', 'warn'],
            act: true,
            grp: 'act',
            upd: '18 Dec 2026',
            tl: [['cur', 'Confirm the scholarship reached the account', '']],
        });
    }

    return requests;
}

async function pushOwned(
    dataSource: Parameters<typeof currentWorker>[0],
    workerId: number,
    requests: Row[],
    spec: { entity: string; idKey: string; title: string; icon: string },
): Promise<void> {
    const rows = await rowsForWorker(dataSource, spec.entity, workerId);

    for (const row of rows) {
        const status = readText(row, 'status') || 'Submitted';
        const done = status.toLowerCase().includes('applied')
            || status.toLowerCase().includes('approved')
            || status.toLowerCase().includes('completed')
            || status.toLowerCase().includes('resolved');

        requests.push({
            id: readText(row, spec.idKey) || String(row[`${spec.entity}_id`] ?? ''),
            ic: spec.icon,
            t: spec.title,
            who: 'You',
            st: [status, done ? 'ok' : 'info'],
            act: false,
            grp: done ? 'done' : 'prog',
            upd: readText(row, 'updated_at'),
            tl: [['cur', status, readText(row, 'updated_at')]],
        });
    }
}

function countGroups(requests: Row[]): Row {
    const counts = { act: 0, prog: 0, done: 0, all: requests.length };

    for (const request of requests) {
        const group = readText(request, 'grp');

        if (group === 'act' || group === 'prog' || group === 'done') {
            counts[group] += 1;
        }
    }

    return counts;
}

function filterTab(requests: Row[], tab: string): Row[] {
    if (tab === 'all' || tab.length === 0) {
        return requests;
    }

    const filtered: Row[] = [];

    for (const request of requests) {
        if (readText(request, 'grp') === tab) {
            filtered.push(request);
        }
    }

    return filtered;
}

export {
    confirm_worker_request,
    confirmWorkerRequestDefinition,
    get_worker_request,
    getWorkerRequestDefinition,
    list_worker_requests,
    listWorkerRequestsDefinition,
};
