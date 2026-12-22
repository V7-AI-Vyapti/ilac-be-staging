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
import { PAYLOAD_RETURN, familyCount } from './worker_context.js';

const applyStaffActionDefinition: FunctionDefinition = {
    function_name: 'apply_staff_action',
    function_description:
        'Apply a staff transition that the worker app then reads.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'action', attribute_data_type: 'string', order: 2 },
        { attribute_name: 'id', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'worker_id', attribute_data_type: 'number', order: 4 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

async function apply_staff_action(args: {
    dataSource: unknown;
    action: unknown;
    id: unknown;
    worker_id: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const action = readText({ action: args.action }, 'action');
    const recordId = readText({ id: args.id }, 'id');
    const workerId = readId({ worker_id: args.worker_id }, 'worker_id');

    if (action === 'verify-registration') {
        return verifyRegistration(dataSource, workerId);
    }

    if (action === 'register-bocw') {
        return registerBocw(dataSource, workerId);
    }

    if (action === 'apply-correction') {
        return applyCorrection(dataSource, recordId);
    }

    if (action === 'approve-family-member') {
        return approveFamilyMember(dataSource, recordId);
    }

    if (action === 'complete-visit') {
        return completeVisit(dataSource, recordId);
    }

    if (action === 'resolve-grievance') {
        return resolveGrievance(dataSource, recordId);
    }

    if (action === 'confirm-counselling') {
        return confirmCounselling(dataSource, workerId);
    }

    throw new Error(`Unknown staff action ${action}`);
}

async function demoWorker(
    dataSource: Parameters<typeof loadRows>[0],
    workerId: number,
): Promise<Row> {
    const workers = await loadRows(dataSource, 'worker');

    if (workerId > 0) {
        for (const worker of workers) {
            if (readId(worker, 'worker_id') === workerId) {
                return worker;
            }
        }
    }

    const first = workers[0];

    if (!first) {
        throw new Error('No worker is registered');
    }

    return first;
}

async function verifyRegistration(
    dataSource: Parameters<typeof loadRows>[0],
    workerId: number,
): Promise<Row> {
    const worker = await demoWorker(dataSource, workerId);

    if (readText(worker, 'registration_approved') !== 'yes') {
        throw new Error('Worker approval is required before verification');
    }

    await updateRow(dataSource, 'worker', readId(worker, 'worker_id'), {
        registration_verified: 'yes',
    });

    return { ok: true, action: 'verify-registration' };
}

async function registerBocw(
    dataSource: Parameters<typeof loadRows>[0],
    workerId: number,
): Promise<Row> {
    const worker = await demoWorker(dataSource, workerId);
    const bocwNo =
        readText(worker, 'bocw_registration_no') || 'APBOCW/NTR/2026/018734';

    await updateRow(dataSource, 'worker', readId(worker, 'worker_id'), {
        bocw_state: 'registered',
        bocw_registration_no: bocwNo,
        bocw_verify_status: 'verified',
    });

    return { ok: true, action: 'register-bocw', bocwNo };
}

async function applyCorrection(
    dataSource: Parameters<typeof loadRows>[0],
    recordId: string,
): Promise<Row> {
    const rows = await loadRows(dataSource, 'profile_correction');
    const match = findByCode(rows, 'correction_code', recordId);

    if (!match) {
        throw new Error(`Correction ${recordId} was not found`);
    }

    const fieldName = readText(match, 'field_name');
    const fieldValue = readText(match, 'field_value');
    const workerField = workerFieldFor(fieldName);

    if (workerField.length > 0) {
        await updateRow(
            dataSource,
            'worker',
            readId(match, 'worker_id'),
            { [workerField]: fieldValue },
        );
    }

    await updateRow(
        dataSource,
        'profile_correction',
        readId(match, 'profile_correction_id'),
        {
            status: 'Applied to your profile',
            updated_at: nowText(),
        },
    );

    return { ok: true, request: { id: recordId, status: 'Applied to your profile' } };
}

async function approveFamilyMember(
    dataSource: Parameters<typeof loadRows>[0],
    recordId: string,
): Promise<Row> {
    const rows = await loadRows(dataSource, 'family_member_request');
    const match = findByCode(rows, 'request_code', recordId);

    if (!match) {
        throw new Error(`Family request ${recordId} was not found`);
    }

    const workerId = readId(match, 'worker_id');
    const created = await createRow(dataSource, 'dependent', {
        worker_id: workerId,
        full_name: readText(match, 'full_name'),
        relationship: readText(match, 'relationship'),
        age: 0,
        education: '',
        aadhaar: '',
        occupation: '',
        is_dependant: 'Yes',
        school: '',
    });

    await updateRow(
        dataSource,
        'family_member_request',
        readId(match, 'family_member_request_id'),
        {
            status: 'Approved – added to your family',
            updated_at: nowText(),
        },
    );

    return {
        ok: true,
        request: {
            id: recordId,
            name: readText(match, 'full_name'),
            status: 'Approved – added to your family',
            statusTone: 'ok',
        },
        member: {
            k: `d${String(created.dependent_id ?? '')}`,
            name: readText(match, 'full_name'),
        },
        familyCount: await familyCount(dataSource, workerId),
    };
}

async function completeVisit(
    dataSource: Parameters<typeof loadRows>[0],
    recordId: string,
): Promise<Row> {
    const rows = await loadRows(dataSource, 'family_visit_request');
    const match = findByCode(rows, 'request_code', recordId);

    if (!match) {
        throw new Error(`Visit ${recordId} was not found`);
    }

    await updateRow(
        dataSource,
        'family_visit_request',
        readId(match, 'family_visit_request_id'),
        {
            status: 'Visit completed – Field Staff Ramesh',
            updated_at: nowText(),
        },
    );

    return { ok: true, request: { id: recordId, status: 'Visit completed' } };
}

async function resolveGrievance(
    dataSource: Parameters<typeof loadRows>[0],
    recordId: string,
): Promise<Row> {
    const rows = await loadRows(dataSource, 'grievance');
    const match = findByCode(rows, 'grievance_code', recordId);

    if (!match) {
        throw new Error(`Grievance ${recordId} was not found`);
    }

    await updateRow(dataSource, 'grievance', readId(match, 'grievance_id'), {
        status: 'Resolved',
        updated_at: nowText(),
    });

    return { ok: true, request: { id: recordId, status: 'Resolved' } };
}

async function confirmCounselling(
    dataSource: Parameters<typeof loadRows>[0],
    workerId: number,
): Promise<Row> {
    const worker = await demoWorker(dataSource, workerId);
    const changes = await loadRows(dataSource, 'counselling_change');
    let pending: Row | undefined;

    for (const change of changes) {
        if (readId(change, 'worker_id') !== readId(worker, 'worker_id')) {
            continue;
        }

        if (readText(change, 'status') === 'Waiting for counsellor') {
            pending = change;
        }
    }

    if (!pending) {
        throw new Error('No counselling change is waiting');
    }

    await updateRow(
        dataSource,
        'counselling_change',
        readId(pending, 'counselling_change_id'),
        {
            status: 'Confirmed',
            updated_at: nowText(),
        },
    );

    return { ok: true, change: pending };
}

function findByCode(rows: Row[], key: string, value: string): Row | undefined {
    for (const row of rows) {
        if (readText(row, key) === value) {
            return row;
        }
    }

    return undefined;
}

function workerFieldFor(fieldName: string): string {
    if (fieldName === 'name') {
        return 'full_name';
    }

    if (fieldName === 'mobile') {
        return 'phone';
    }

    if (fieldName === 'address') {
        return 'address';
    }

    if (fieldName === 'trade') {
        return 'trade';
    }

    if (fieldName === 'education') {
        return 'education';
    }

    if (fieldName === 'bank') {
        return 'bank_masked';
    }

    if (fieldName === 'riceCard') {
        return 'rice_card_masked';
    }

    return '';
}

export { apply_staff_action, applyStaffActionDefinition };
