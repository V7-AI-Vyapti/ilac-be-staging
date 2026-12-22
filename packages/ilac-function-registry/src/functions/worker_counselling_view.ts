import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    createRow,
    nowText,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';
import {
    PAYLOAD_RETURN,
    currentWorker,
    rowsForWorker,
    workerIdOf,
} from './worker_context.js';

const getWorkerCounsellingDefinition: FunctionDefinition = {
    function_name: 'get_worker_counselling',
    function_description:
        'Return counselling sessions and pending change requests for the worker.',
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

const saveWorkerCounsellingChangeDefinition: FunctionDefinition = {
    function_name: 'save_worker_counselling_change',
    function_description:
        'Request, confirm, or withdraw a counselling change. Does not save the counsellor session.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'action', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'when', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'note', attribute_data_type: 'string', order: 5 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

async function get_worker_counselling(args: {
    dataSource: unknown;
    current_user_email: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const workerId = workerIdOf(worker);
    const sessions = await rowsForWorker(dataSource, 'counselling', workerId);
    const changes = await rowsForWorker(
        dataSource,
        'counselling_change',
        workerId,
    );

    return {
        sessions,
        current: sessions[sessions.length - 1] ?? null,
        changes,
    };
}

async function save_worker_counselling_change(args: {
    dataSource: unknown;
    current_user_email: unknown;
    action: unknown;
    when: unknown;
    note: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const created = await createRow(dataSource, 'counselling_change', {
        worker_id: workerIdOf(worker),
        action: readText({ action: args.action }, 'action') || 'request',
        requested_when: readText({ when: args.when }, 'when'),
        note: readText({ note: args.note }, 'note'),
        status: 'Waiting for counsellor',
        updated_at: nowText(),
    });

    return {
        ok: true,
        change: created,
        ...(await get_worker_counselling(args)),
    };
}

export {
    get_worker_counselling,
    getWorkerCounsellingDefinition,
    save_worker_counselling_change,
    saveWorkerCounsellingChangeDefinition,
};
