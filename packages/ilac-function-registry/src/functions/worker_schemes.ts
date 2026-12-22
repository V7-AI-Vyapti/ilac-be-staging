import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    createRow,
    nowText,
    readId,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';
import { match_schemes } from './match_schemes.js';
import {
    PAYLOAD_RETURN,
    currentWorker,
    nextCode,
    paginate,
    rowsForWorker,
    workerIdOf,
} from './worker_context.js';

const listWorkerSchemesDefinition: FunctionDefinition = {
    function_name: 'list_worker_schemes',
    function_description:
        'List welfare schemes matched to the signed-in worker household.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'owner', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'q', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'mine', attribute_data_type: 'string', order: 5 },
        { attribute_name: 'page', attribute_data_type: 'string', order: 6 },
        { attribute_name: 'limit', attribute_data_type: 'string', order: 7 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const getWorkerSchemeDefinition: FunctionDefinition = {
    function_name: 'get_worker_scheme',
    function_description: 'Return one scheme and household status.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'scheme_id', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const askWorkerReferralDefinition: FunctionDefinition = {
    function_name: 'ask_worker_referral',
    function_description:
        'Ask Field Staff to open a referral for one scheme. Does not open the referral.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'scheme_id', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'note', attribute_data_type: 'string', order: 4 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

async function list_worker_schemes(args: {
    dataSource: unknown;
    current_user_email: unknown;
    owner: unknown;
    q: unknown;
    mine: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const schemes = await matchedSchemes(dataSource, worker);
    const filtered = filterSchemes(schemes, args);
    const page = paginate({
        items: filtered,
        page: args.page,
        limit: args.limit,
    });

    return {
        schemes: page.items,
        pagination: page.pagination,
    };
}

async function get_worker_scheme(args: {
    dataSource: unknown;
    current_user_email: unknown;
    scheme_id: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const schemes = await matchedSchemes(dataSource, worker);
    const schemeId = readText({ scheme_id: args.scheme_id }, 'scheme_id');
    const match = schemes.find(function sameScheme(row) {
        return (
            String(row.id) === schemeId ||
            readText(row, 'name') === schemeId
        );
    });

    if (!match) {
        throw new Error(`Scheme ${schemeId} was not found`);
    }

    return { scheme: match };
}

async function ask_worker_referral(args: {
    dataSource: unknown;
    current_user_email: unknown;
    scheme_id: unknown;
    note: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const detail = await get_worker_scheme(args);
    const scheme = detail.scheme as Row;
    const existing = await rowsForWorker(
        dataSource,
        'referral_ask',
        workerIdOf(worker),
    );
    const created = await createRow(dataSource, 'referral_ask', {
        worker_id: workerIdOf(worker),
        scheme_id: readId(scheme, 'id') || Number(args.scheme_id) || 0,
        scheme_name: readText(scheme, 'name'),
        ask_code: nextCode('ASK-NTR-', existing),
        note: readText({ note: args.note }, 'note'),
        status: 'Waiting for Field Staff',
        updated_at: nowText(),
    });

    return {
        ok: true,
        ask: created,
        scheme,
    };
}

async function matchedSchemes(
    dataSource: Parameters<typeof currentWorker>[0],
    worker: Row,
): Promise<Row[]> {
    const matched = await match_schemes({
        dataSource,
        worker_id: workerIdOf(worker),
    });
    const asks = await rowsForWorker(
        dataSource,
        'referral_ask',
        workerIdOf(worker),
    );
    const referrals = await rowsForWorker(
        dataSource,
        'referral',
        workerIdOf(worker),
    );
    const cards: Row[] = [];

    for (const scheme of matched) {
        const schemeId = readId(scheme, 'scheme_id');
        const name = readText(scheme, 'scheme_name');

        cards.push({
            id: schemeId,
            name,
            owner: readText(scheme, 'scheme_owner'),
            department: readText(scheme, 'department'),
            description: readText(scheme, 'description'),
            mine: true,
            asked: hasAsk(asks, name),
            referred: hasReferral(referrals, name),
        });
    }

    return cards;
}

function filterSchemes(
    schemes: Row[],
    args: { owner: unknown; q: unknown; mine: unknown },
): Row[] {
    const owner = readText({ owner: args.owner }, 'owner').toLowerCase();
    const query = readText({ q: args.q }, 'q').toLowerCase();
    const mine = readText({ mine: args.mine }, 'mine').toLowerCase();
    const filtered: Row[] = [];

    for (const scheme of schemes) {
        if (owner.length > 0 && readText(scheme, 'owner').toLowerCase() !== owner) {
            continue;
        }

        if (
            query.length > 0 &&
            !readText(scheme, 'name').toLowerCase().includes(query)
        ) {
            continue;
        }

        if (mine === 'true' || mine === 'yes' || mine === '1') {
            if (scheme.mine !== true) {
                continue;
            }
        }

        filtered.push(scheme);
    }

    return filtered;
}

function hasAsk(asks: Row[], schemeName: string): boolean {
    for (const ask of asks) {
        if (readText(ask, 'scheme_name') === schemeName) {
            return true;
        }
    }

    return false;
}

function hasReferral(referrals: Row[], schemeName: string): boolean {
    for (const referral of referrals) {
        if (readText(referral, 'scheme_name') === schemeName) {
            return true;
        }
    }

    return false;
}

export {
    ask_worker_referral,
    askWorkerReferralDefinition,
    get_worker_scheme,
    getWorkerSchemeDefinition,
    list_worker_schemes,
    listWorkerSchemesDefinition,
};
