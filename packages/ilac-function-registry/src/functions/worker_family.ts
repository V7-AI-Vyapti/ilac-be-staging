import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    createRow,
    nowText,
    readId,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';
import {
    PAYLOAD_RETURN,
    currentWorker,
    firstName,
    initials,
    nextCode,
    paginate,
    rowsForWorker,
    uniqueDependents,
    workerIdOf,
} from './worker_context.js';

const listWorkerFamilyDefinition: FunctionDefinition = {
    function_name: 'list_worker_family',
    function_description: 'List household members for the signed-in worker.',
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

const getWorkerFamilyMemberDefinition: FunctionDefinition = {
    function_name: 'get_worker_family_member',
    function_description: 'Return one household member and that member schemes.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'member_key', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const listWorkerFamilyRequestsDefinition: FunctionDefinition = {
    function_name: 'list_worker_family_requests',
    function_description:
        'List family-member and visit requests for the signed-in worker.',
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

const saveWorkerFamilyRequestDefinition: FunctionDefinition = {
    function_name: 'save_worker_family_request',
    function_description:
        'Submit a family-member request or a visit request.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'kind', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'name', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'relationship', attribute_data_type: 'string', order: 5 },
        { attribute_name: 'note', attribute_data_type: 'string', order: 6 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

async function list_worker_family(args: {
    dataSource: unknown;
    current_user_email: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const members = await familyMembers(dataSource, worker);
    const page = paginate({
        items: members,
        page: args.page,
        limit: args.limit,
    });

    return {
        members: page.items,
        pagination: page.pagination,
    };
}

async function get_worker_family_member(args: {
    dataSource: unknown;
    current_user_email: unknown;
    member_key: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const members = await familyMembers(dataSource, worker);
    const memberKey = readText({ member_key: args.member_key }, 'member_key');
    const match = members.find(function sameKey(row) {
        return readText(row, 'k') === memberKey;
    });

    if (!match) {
        throw new Error(`Family member ${memberKey} was not found`);
    }

    return {
        member: match,
        schemes: [],
    };
}

async function list_worker_family_requests(args: {
    dataSource: unknown;
    current_user_email: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const workerId = workerIdOf(worker);
    const memberRequests = await rowsForWorker(
        dataSource,
        'family_member_request',
        workerId,
    );
    const visitRequests = await rowsForWorker(
        dataSource,
        'family_visit_request',
        workerId,
    );
    const memberPage = paginate({
        items: memberRequests,
        page: args.page,
        limit: args.limit,
    });
    const visitPage = paginate({
        items: visitRequests,
        page: args.page,
        limit: args.limit,
    });

    return {
        memberRequests: memberPage.items,
        visitRequests: visitPage.items,
        pagination: {
            memberRequests: memberPage.pagination,
            visitRequests: visitPage.pagination,
        },
    };
}

async function save_worker_family_request(args: {
    dataSource: unknown;
    current_user_email: unknown;
    kind: unknown;
    name: unknown;
    relationship: unknown;
    note: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const workerId = workerIdOf(worker);
    const kind = readText({ kind: args.kind }, 'kind') || 'member';

    if (kind === 'visit') {
        const existing = await rowsForWorker(
            dataSource,
            'family_visit_request',
            workerId,
        );
        const created = await createRow(dataSource, 'family_visit_request', {
            worker_id: workerId,
            request_code: nextCode('VIS-NTR-', existing),
            note: readText({ note: args.note }, 'note'),
            status: 'Waiting for Field Staff',
            updated_at: nowText(),
        });

        return { ok: true, request: created };
    }

    const existing = await rowsForWorker(
        dataSource,
        'family_member_request',
        workerId,
    );
    const created = await createRow(dataSource, 'family_member_request', {
        worker_id: workerId,
        request_code: nextCode('FMR-NTR-', existing),
        full_name: readText({ name: args.name }, 'name'),
        relationship: readText({ relationship: args.relationship }, 'relationship'),
        note: readText({ note: args.note }, 'note'),
        status: 'Waiting for Field Staff',
        updated_at: nowText(),
    });

    return { ok: true, request: created };
}

async function familyMembers(
    dataSource: Parameters<typeof currentWorker>[0],
    worker: Row,
): Promise<Row[]> {
    const dependents = uniqueDependents(
        await rowsForWorker(dataSource, 'dependent', workerIdOf(worker)),
    );
    const members: Row[] = [
        {
            k: 'self',
            name: readText(worker, 'full_name'),
            first: firstName(readText(worker, 'full_name')),
            ini: initials(readText(worker, 'full_name')),
            rel: 'You',
            age: readId(worker, 'age'),
        },
    ];

    for (const dependent of dependents) {
        const fullName = readText(dependent, 'full_name');

        members.push({
            k: `d${String(dependent.dependent_id ?? fullName)}`,
            name: fullName,
            first: firstName(fullName),
            ini: initials(fullName),
            rel: readText(dependent, 'relationship'),
            age: readId(dependent, 'age'),
            education: readText(dependent, 'education'),
        });
    }

    return members;
}

export {
    get_worker_family_member,
    getWorkerFamilyMemberDefinition,
    list_worker_family,
    list_worker_family_requests,
    listWorkerFamilyDefinition,
    listWorkerFamilyRequestsDefinition,
    save_worker_family_request,
    saveWorkerFamilyRequestDefinition,
};
