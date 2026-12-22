import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    createRow,
    loadRows,
    nowText,
    readId,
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
    rowsForWorker,
    saveWorkerPatch,
    workerCard,
    workerIdOf,
} from './worker_context.js';

function workerAttr() {
    return [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
    ];
}

const listWorkerDocumentsDefinition: FunctionDefinition = {
    function_name: 'list_worker_documents',
    function_description: 'List documents for the signed-in worker.',
    function_attributes: [
        ...workerAttr(),
        { attribute_name: 'page', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'limit', attribute_data_type: 'string', order: 4 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const getWorkerDocumentDefinition: FunctionDefinition = {
    function_name: 'get_worker_document',
    function_description: 'Return one worker document.',
    function_attributes: [
        ...workerAttr(),
        { attribute_name: 'document_id', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const downloadWorkerDocumentDefinition: FunctionDefinition = {
    function_name: 'download_worker_document',
    function_description: 'Return download details for one worker document.',
    function_attributes: [
        ...workerAttr(),
        { attribute_name: 'document_id', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const listWorkerTrainingDefinition: FunctionDefinition = {
    function_name: 'list_worker_training',
    function_description: 'Return the training catalogue for the worker.',
    function_attributes: workerAttr(),
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const listWorkerMessagesDefinition: FunctionDefinition = {
    function_name: 'list_worker_messages',
    function_description: 'List SMS and WhatsApp messages for the worker.',
    function_attributes: [
        ...workerAttr(),
        { attribute_name: 'channel', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'page', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'limit', attribute_data_type: 'string', order: 5 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const getWorkerMessageDefinition: FunctionDefinition = {
    function_name: 'get_worker_message',
    function_description: 'Open one message and mark it read.',
    function_attributes: [
        ...workerAttr(),
        { attribute_name: 'message_id', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const markWorkerMessageReadDefinition: FunctionDefinition = {
    function_name: 'mark_worker_message_read',
    function_description: 'Mark one worker message as read.',
    function_attributes: [
        ...workerAttr(),
        { attribute_name: 'message_id', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const listWorkerUpdatesDefinition: FunctionDefinition = {
    function_name: 'list_worker_updates',
    function_description: 'List updates for the signed-in worker.',
    function_attributes: [
        ...workerAttr(),
        { attribute_name: 'page', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'limit', attribute_data_type: 'string', order: 4 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const markWorkerUpdatesSeenDefinition: FunctionDefinition = {
    function_name: 'mark_worker_updates_seen',
    function_description: 'Mark worker updates as seen.',
    function_attributes: workerAttr(),
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const getWorkerHelpDefinition: FunctionDefinition = {
    function_name: 'get_worker_help',
    function_description: 'Return help contacts and grievance categories.',
    function_attributes: workerAttr(),
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const listWorkerGrievancesDefinition: FunctionDefinition = {
    function_name: 'list_worker_grievances',
    function_description: 'List grievances submitted by the worker.',
    function_attributes: [
        ...workerAttr(),
        { attribute_name: 'page', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'limit', attribute_data_type: 'string', order: 4 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const saveWorkerGrievanceDefinition: FunctionDefinition = {
    function_name: 'save_worker_grievance',
    function_description: 'Submit a grievance for the signed-in worker.',
    function_attributes: [
        ...workerAttr(),
        { attribute_name: 'category', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'detail', attribute_data_type: 'string', order: 4 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const saveWorkerAccidentDefinition: FunctionDefinition = {
    function_name: 'save_worker_accident',
    function_description: 'Report a work accident for the signed-in worker.',
    function_attributes: [
        ...workerAttr(),
        { attribute_name: 'detail', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'place', attribute_data_type: 'string', order: 4 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const getWorkerPrivacyDefinition: FunctionDefinition = {
    function_name: 'get_worker_privacy',
    function_description: 'Return privacy choices for the signed-in worker.',
    function_attributes: workerAttr(),
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const saveWorkerPrivacyDefinition: FunctionDefinition = {
    function_name: 'save_worker_privacy',
    function_description: 'Save privacy choices for the signed-in worker.',
    function_attributes: [
        ...workerAttr(),
        { attribute_name: 'sms', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'wa', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'share', attribute_data_type: 'string', order: 5 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const exportWorkerPrivacyDefinition: FunctionDefinition = {
    function_name: 'export_worker_privacy',
    function_description: 'Export the signed-in worker data.',
    function_attributes: workerAttr(),
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const withdrawWorkerPrivacyDefinition: FunctionDefinition = {
    function_name: 'withdraw_worker_privacy',
    function_description: 'Withdraw consent for the signed-in worker.',
    function_attributes: workerAttr(),
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

async function list_worker_documents(args: {
    dataSource: unknown;
    current_user_email: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const documents = await rowsForWorker(
        dataSource,
        'worker_document',
        workerIdOf(worker),
    );
    const page = paginate({
        items: documents,
        page: args.page,
        limit: args.limit,
    });

    return { documents: page.items, pagination: page.pagination };
}

async function get_worker_document(args: {
    dataSource: unknown;
    current_user_email: unknown;
    document_id: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const documents = await rowsForWorker(
        dataSource,
        'worker_document',
        workerIdOf(worker),
    );
    const documentId = readText({ document_id: args.document_id }, 'document_id');
    const match = documents.find(function sameDocument(row) {
        return (
            String(row.worker_document_id) === documentId ||
            readText(row, 'document_code') === documentId
        );
    });

    if (!match) {
        throw new Error(`Document ${documentId} was not found`);
    }

    return { document: match };
}

async function download_worker_document(args: {
    dataSource: unknown;
    current_user_email: unknown;
    document_id: unknown;
}): Promise<Row> {
    const detail = await get_worker_document(args);
    const document = detail.document as Row;

    return {
        document,
        download: {
            fileName: readText(document, 'file_name') || 'document.txt',
            body: readText(document, 'body') || readText(document, 'title'),
        },
    };
}

async function list_worker_training(args: {
    dataSource: unknown;
    current_user_email: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    await currentWorker(dataSource, args.current_user_email);
    const roles = await loadRows(dataSource, 'job_role');
    const qualifications = await loadRows(dataSource, 'qualification');

    return {
        roles,
        qualifications,
    };
}

async function list_worker_messages(args: {
    dataSource: unknown;
    current_user_email: unknown;
    channel: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const messages = await rowsForWorker(
        dataSource,
        'worker_message',
        workerIdOf(worker),
    );
    const channel = readText({ channel: args.channel }, 'channel');
    const filtered: Row[] = [];

    for (const message of messages) {
        if (channel.length === 0 || readText(message, 'channel') === channel) {
            filtered.push(message);
        }
    }

    const page = paginate({
        items: filtered,
        page: args.page,
        limit: args.limit,
    });

    return { messages: page.items, pagination: page.pagination };
}

async function get_worker_message(args: {
    dataSource: unknown;
    current_user_email: unknown;
    message_id: unknown;
}): Promise<Row> {
    return mark_worker_message_read(args);
}

async function mark_worker_message_read(args: {
    dataSource: unknown;
    current_user_email: unknown;
    message_id: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const messages = await rowsForWorker(
        dataSource,
        'worker_message',
        workerIdOf(worker),
    );
    const messageId = readText({ message_id: args.message_id }, 'message_id');
    const match = messages.find(function sameMessage(row) {
        return (
            String(row.worker_message_id) === messageId ||
            readText(row, 'message_code') === messageId
        );
    });

    if (!match) {
        throw new Error(`Message ${messageId} was not found`);
    }

    await updateRow(
        dataSource,
        'worker_message',
        readId(match, 'worker_message_id'),
        { read_status: 'read' },
    );
    match.read_status = 'read';

    return { message: match };
}

async function list_worker_updates(args: {
    dataSource: unknown;
    current_user_email: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const updates = await rowsForWorker(
        dataSource,
        'worker_update',
        workerIdOf(worker),
    );
    const page = paginate({
        items: updates,
        page: args.page,
        limit: args.limit,
    });

    return { updates: page.items, pagination: page.pagination };
}

async function mark_worker_updates_seen(args: {
    dataSource: unknown;
    current_user_email: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const updates = await rowsForWorker(
        dataSource,
        'worker_update',
        workerIdOf(worker),
    );

    for (const update of updates) {
        await updateRow(
            dataSource,
            'worker_update',
            readId(update, 'worker_update_id'),
            { seen_status: 'seen' },
        );
    }

    return list_worker_updates({
        ...args,
        page: '1',
        limit: '',
    });
}

async function get_worker_help(args: {
    dataSource: unknown;
    current_user_email: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);

    return {
        fieldStaff: {
            name: readText(worker, 'field_staff_name') || 'Ramesh',
            mobile: readText(worker, 'field_staff_mobile') || '9849022117',
        },
        categories: [
            'Wages',
            'Safety',
            'Scheme delay',
            'Registration',
            'Other',
        ],
        helpline: '1800 425 2977',
    };
}

async function list_worker_grievances(args: {
    dataSource: unknown;
    current_user_email: unknown;
    page: unknown;
    limit: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const items = await rowsForWorker(
        dataSource,
        'grievance',
        workerIdOf(worker),
    );
    const page = paginate({
        items,
        page: args.page,
        limit: args.limit,
    });

    return {
        items: page.items,
        categories: ['Wages', 'Safety', 'Scheme delay', 'Registration', 'Other'],
        pagination: page.pagination,
    };
}

async function save_worker_grievance(args: {
    dataSource: unknown;
    current_user_email: unknown;
    category: unknown;
    detail: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const existing = await rowsForWorker(
        dataSource,
        'grievance',
        workerIdOf(worker),
    );
    const created = await createRow(dataSource, 'grievance', {
        worker_id: workerIdOf(worker),
        grievance_code: nextCode('GRV-2026-', existing),
        category: readText({ category: args.category }, 'category'),
        detail: readText({ detail: args.detail }, 'detail'),
        status: 'Submitted',
        updated_at: nowText(),
    });

    return { ok: true, grievance: created };
}

async function save_worker_accident(args: {
    dataSource: unknown;
    current_user_email: unknown;
    detail: unknown;
    place: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const existing = await rowsForWorker(
        dataSource,
        'accident_report',
        workerIdOf(worker),
    );
    const created = await createRow(dataSource, 'accident_report', {
        worker_id: workerIdOf(worker),
        accident_code: nextCode('ACC-NTR-', existing),
        detail: readText({ detail: args.detail }, 'detail'),
        place: readText({ place: args.place }, 'place'),
        status: 'Submitted',
        updated_at: nowText(),
    });

    return { ok: true, accident: created };
}

async function get_worker_privacy(args: {
    dataSource: unknown;
    current_user_email: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const rows = await rowsForWorker(
        dataSource,
        'privacy_choice',
        workerIdOf(worker),
    );

    return {
        worker: await workerCard(dataSource, worker),
        choices: rows[0] ?? { sms: 'yes', wa: 'yes', share: 'yes' },
        withdrawn: readText(worker, 'consent_withdrawn') === 'yes',
    };
}

async function save_worker_privacy(args: {
    dataSource: unknown;
    current_user_email: unknown;
    sms: unknown;
    wa: unknown;
    share: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const workerId = workerIdOf(worker);
    const rows = await rowsForWorker(dataSource, 'privacy_choice', workerId);
    const patch = {
        worker_id: workerId,
        sms: readText({ sms: args.sms }, 'sms') || 'yes',
        wa: readText({ wa: args.wa }, 'wa') || 'yes',
        share: readText({ share: args.share }, 'share') || 'yes',
        updated_at: nowText(),
    };

    if (rows[0]) {
        await updateRow(
            dataSource,
            'privacy_choice',
            readId(rows[0], 'privacy_choice_id'),
            patch,
        );
    } else {
        await createRow(dataSource, 'privacy_choice', patch);
    }

    return get_worker_privacy(args);
}

async function export_worker_privacy(args: {
    dataSource: unknown;
    current_user_email: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const workerId = workerIdOf(worker);

    return {
        worker: await workerCard(dataSource, worker),
        family: await rowsForWorker(dataSource, 'dependent', workerId),
        requests: await rowsForWorker(dataSource, 'referral', workerId),
        documents: await rowsForWorker(dataSource, 'worker_document', workerId),
    };
}

async function withdraw_worker_privacy(args: {
    dataSource: unknown;
    current_user_email: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);

    await saveWorkerPatch(dataSource, worker, { consent_withdrawn: 'yes' });

    return get_worker_privacy(args);
}

export {
    download_worker_document,
    downloadWorkerDocumentDefinition,
    export_worker_privacy,
    exportWorkerPrivacyDefinition,
    get_worker_document,
    get_worker_help,
    get_worker_message,
    get_worker_privacy,
    getWorkerDocumentDefinition,
    getWorkerHelpDefinition,
    getWorkerMessageDefinition,
    getWorkerPrivacyDefinition,
    list_worker_documents,
    list_worker_grievances,
    list_worker_messages,
    list_worker_training,
    list_worker_updates,
    listWorkerDocumentsDefinition,
    listWorkerGrievancesDefinition,
    listWorkerMessagesDefinition,
    listWorkerTrainingDefinition,
    listWorkerUpdatesDefinition,
    mark_worker_message_read,
    mark_worker_updates_seen,
    markWorkerMessageReadDefinition,
    markWorkerUpdatesSeenDefinition,
    save_worker_accident,
    save_worker_grievance,
    save_worker_privacy,
    saveWorkerAccidentDefinition,
    saveWorkerGrievanceDefinition,
    saveWorkerPrivacyDefinition,
    withdraw_worker_privacy,
    withdrawWorkerPrivacyDefinition,
};
