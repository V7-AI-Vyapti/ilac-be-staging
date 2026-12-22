import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    RECORDS_RETURN,
    loadRows,
    readId,
    requireDataSource,
    workerOrThrow,
    type Row,
} from './rows.js';

const matchSchemesDefinition: FunctionDefinition = {
    function_name: 'match_schemes',
    function_description:
        'Return the welfare schemes that fit this household baseline.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 2 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function match_schemes(args: {
    dataSource: unknown;
    worker_id: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const workerId = readId({ worker_id: args.worker_id }, 'worker_id');

    await workerOrThrow(dataSource, workerId);

    return loadRows(dataSource, 'scheme');
}

export { match_schemes, matchSchemesDefinition };
