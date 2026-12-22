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

const SUBJECTS = ['worker', 'referral', 'placement', 'counselling'] as const;

const runGovernedQueryDefinition: FunctionDefinition = {
    function_name: 'run_governed_query',
    function_description:
        'Run a governed count and store the filter, numerator, denominator, and as-of time.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'scope', attribute_data_type: 'string', order: 2 },
        { attribute_name: 'district', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'subject', attribute_data_type: 'string', order: 4 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

function isSubject(value: string): value is (typeof SUBJECTS)[number] {
    for (const subject of SUBJECTS) {
        if (subject === value) {
            return true;
        }
    }

    return false;
}

function scopedRows(rows: Row[], scope: string, district: string): Row[] {
    if (scope === 'state') {
        return rows;
    }

    const matched: Row[] = [];

    for (const row of rows) {
        if (readText(row, 'district') === district) {
            matched.push(row);
        }
    }

    return matched;
}

async function run_governed_query(args: {
    dataSource: unknown;
    scope: unknown;
    district: unknown;
    subject: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const scope = readText({ scope: args.scope }, 'scope');
    const district = readText({ district: args.district }, 'district');
    const subject = readText({ subject: args.subject }, 'subject');

    if (scope !== 'district' && scope !== 'state') {
        throw new Error('scope must be district or state');
    }

    if (scope === 'district' && !district) {
        throw new Error('district is required for a district query');
    }

    if (!isSubject(subject)) {
        throw new Error(
            'subject must be worker, referral, placement, or counselling',
        );
    }

    const workers = scopedRows(
        await loadRows(dataSource, 'worker'),
        scope,
        district,
    );
    const rows = scopedRows(
        await loadRows(dataSource, subject),
        scope,
        district,
    );
    const asOf = nowText();
    const saved = await createRow(dataSource, 'report', {
        title: `${subject} query`,
        scope,
        district: scope === 'state' ? '' : district,
        filter: `${subject}; ${scope === 'state' ? 'all districts' : district}`,
        numerator: rows.length,
        denominator: workers.length,
        as_of: asOf,
        result_json: JSON.stringify({
            subject,
            rows: rows.length,
            denominator: workers.length,
            as_of: asOf,
        }),
    });

    return [saved];
}

export { run_governed_query, runGovernedQueryDefinition };
