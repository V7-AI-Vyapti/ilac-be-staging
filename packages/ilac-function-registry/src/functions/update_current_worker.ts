import type { FunctionDefinition } from '@vyapti/core/function-library';
import { readText, requireDataSource, type Row } from './rows.js';
import {
    PAYLOAD_RETURN,
    currentWorker,
    saveWorkerPatch,
    sessionCard,
} from './worker_context.js';

const updateCurrentWorkerDefinition: FunctionDefinition = {
    function_name: 'update_current_worker',
    function_description: 'Save the signed-in worker language.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'lang', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

async function update_current_worker(args: {
    dataSource: unknown;
    current_user_email: unknown;
    lang: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const lang = readText({ lang: args.lang }, 'lang');

    if (lang !== 'en' && lang !== 'te') {
        throw new Error('lang must be en or te');
    }

    await saveWorkerPatch(dataSource, worker, { language: lang });
    worker.language = lang;

    return {
        session: await sessionCard(dataSource, worker),
    };
}

export { update_current_worker, updateCurrentWorkerDefinition };
