import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    createRow,
    nowText,
    readText,
    requireDataSource,
    updateRow,
    type Row,
} from './rows.js';
import {
    PAYLOAD_RETURN,
    currentWorker,
    nextCode,
    paginate,
    profileCard,
    rowsForWorker,
    workerIdOf,
} from './worker_context.js';

const listWorkerCorrectionsDefinition: FunctionDefinition = {
    function_name: 'list_worker_corrections',
    function_description:
        'Return editable profile fields and correction requests.',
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

const saveWorkerCorrectionDefinition: FunctionDefinition = {
    function_name: 'save_worker_correction',
    function_description: 'Submit a profile correction for Field Staff.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'field', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'value', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'reason', attribute_data_type: 'string', order: 5 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const getWorkerAvailabilityDefinition: FunctionDefinition = {
    function_name: 'get_worker_availability',
    function_description: 'Return counselling availability for the worker.',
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

const saveWorkerAvailabilityDefinition: FunctionDefinition = {
    function_name: 'save_worker_availability',
    function_description: 'Save counselling availability for the worker.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'days', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'slots', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'mode', attribute_data_type: 'string', order: 5 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

async function list_worker_corrections(args: {
    dataSource: unknown;
    current_user_email: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const corrections = await rowsForWorker(
        dataSource,
        'profile_correction',
        workerIdOf(worker),
    );
    const page = paginate({
        items: corrections,
        page: args.page,
        limit: args.limit,
    });

    return {
        profile: await profileCard(dataSource, worker),
        fields: [
            'name',
            'mobile',
            'address',
            'trade',
            'education',
            'bank',
            'riceCard',
        ],
        corrections: page.items,
        pagination: page.pagination,
    };
}

async function save_worker_correction(args: {
    dataSource: unknown;
    current_user_email: unknown;
    field: unknown;
    value: unknown;
    reason: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const existing = await rowsForWorker(
        dataSource,
        'profile_correction',
        workerIdOf(worker),
    );
    const created = await createRow(dataSource, 'profile_correction', {
        worker_id: workerIdOf(worker),
        correction_code: nextCode('COR-NTR-', existing),
        field_name: readText({ field: args.field }, 'field'),
        field_value: readText({ value: args.value }, 'value'),
        reason: readText({ reason: args.reason }, 'reason'),
        status: 'Waiting for Field Staff',
        updated_at: nowText(),
    });

    return { ok: true, correction: created };
}

async function get_worker_availability(args: {
    dataSource: unknown;
    current_user_email: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const rows = await rowsForWorker(
        dataSource,
        'worker_availability',
        workerIdOf(worker),
    );

    return {
        choices: {
            days: ['Weekdays', 'Saturday', 'Any day'],
            slots: ['Morning', 'Afternoon', 'Evening'],
            modes: ['Phone', 'Centre', 'Video'],
        },
        availability: rows[0] ?? null,
    };
}

async function save_worker_availability(args: {
    dataSource: unknown;
    current_user_email: unknown;
    days: unknown;
    slots: unknown;
    mode: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const workerId = workerIdOf(worker);
    const rows = await rowsForWorker(
        dataSource,
        'worker_availability',
        workerId,
    );
    const patch = {
        worker_id: workerId,
        days: readText({ days: args.days }, 'days'),
        slots: readText({ slots: args.slots }, 'slots'),
        mode: readText({ mode: args.mode }, 'mode'),
        updated_at: nowText(),
    };

    if (rows[0]) {
        await updateRow(
            dataSource,
            'worker_availability',
            Number(rows[0].worker_availability_id),
            patch,
        );
    } else {
        await createRow(dataSource, 'worker_availability', patch);
    }

    return get_worker_availability(args);
}

export {
    get_worker_availability,
    getWorkerAvailabilityDefinition,
    list_worker_corrections,
    listWorkerCorrectionsDefinition,
    save_worker_availability,
    save_worker_correction,
    saveWorkerAvailabilityDefinition,
    saveWorkerCorrectionDefinition,
};
