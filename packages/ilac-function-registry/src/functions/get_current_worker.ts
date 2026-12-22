import type { FunctionDefinition } from '@vyapti/core/function-library';
import { requireDataSource, type Row } from './rows.js';
import {
    PAYLOAD_RETURN,
    currentWorker,
    profileCard,
    sessionCard,
    workerCard,
} from './worker_context.js';

const getCurrentWorkerDefinition: FunctionDefinition = {
    function_name: 'get_current_worker',
    function_description:
        'Return the signed-in worker profile, registration flags, and session.',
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

async function get_current_worker(args: {
    dataSource: unknown;
    current_user_email: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);

    return {
        worker: await workerCard(dataSource, worker),
        profile: await profileCard(dataSource, worker),
        session: await sessionCard(dataSource, worker),
    };
}

export { get_current_worker, getCurrentWorkerDefinition };
