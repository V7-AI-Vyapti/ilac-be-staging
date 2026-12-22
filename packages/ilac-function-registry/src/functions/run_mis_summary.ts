import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    RECORDS_RETURN,
    createRow,
    loadRows,
    nowText,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';

const runMisSummaryDefinition: FunctionDefinition = {
    function_name: 'run_mis_summary',
    function_description:
        'Save a district or state summary with the count, the denominator, and the as-of time.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'scope', attribute_data_type: 'string', order: 2 },
        { attribute_name: 'district', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

function inScope(row: Row, scope: string, district: string): boolean {
    if (scope === 'state') {
        return true;
    }

    return readText(row, 'district') === district;
}

function countRows(rows: Row[], scope: string, district: string): number {
    let total = 0;

    for (const row of rows) {
        if (inScope(row, scope, district)) {
            total += 1;
        }
    }

    return total;
}

async function run_mis_summary(args: {
    dataSource: unknown;
    scope: unknown;
    district: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const scope = readText({ scope: args.scope }, 'scope');
    const district = readText({ district: args.district }, 'district');

    if (scope !== 'district' && scope !== 'state') {
        throw new Error('scope must be district or state');
    }

    if (scope === 'district' && !district) {
        throw new Error('district is required for a district summary');
    }

    const workers = await loadRows(dataSource, 'worker');
    const referrals = await loadRows(dataSource, 'referral');
    const placements = await loadRows(dataSource, 'placement');
    const counselling = await loadRows(dataSource, 'counselling');
    const workerCount = countRows(workers, scope, district);
    const asOf = nowText();
    const result = {
        workers: workerCount,
        referrals: countRows(referrals, scope, district),
        placements: countRows(placements, scope, district),
        counselling: countRows(counselling, scope, district),
    };
    const saved = await createRow(dataSource, 'report', {
        title: scope === 'state' ? 'State summary' : 'District summary',
        scope,
        district: scope === 'state' ? '' : district,
        filter: scope === 'state' ? 'all districts' : district,
        numerator: workerCount,
        denominator: workerCount,
        as_of: asOf,
        result_json: JSON.stringify(result),
    });

    return [saved];
}

export { run_mis_summary, runMisSummaryDefinition };
