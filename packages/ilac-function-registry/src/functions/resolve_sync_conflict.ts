import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    RECORDS_RETURN,
    findByText,
    loadRows,
    readId,
    readText,
    requireDataSource,
    updateRow,
    type Row,
} from './rows.js';

const resolveSyncConflictDefinition: FunctionDefinition = {
    function_name: 'resolve_sync_conflict',
    function_description:
        'Settle a sync conflict. accept_server keeps the verified value. keep_mine sends the phone value to a supervisor.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'client_id', attribute_data_type: 'string', order: 2 },
        { attribute_name: 'decision', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function resolve_sync_conflict(args: {
    dataSource: unknown;
    client_id: unknown;
    decision: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const clientId = readText({ client_id: args.client_id }, 'client_id');
    const decision = readText({ decision: args.decision }, 'decision');
    const visit = findByText(
        await loadRows(dataSource, 'field_visit'),
        'client_id',
        clientId,
    );

    if (!visit) {
        throw new Error(`field visit ${clientId} was not found`);
    }

    const visitId = readId(visit, 'field_visit_id');

    if (decision === 'accept_server') {
        await updateRow(dataSource, 'field_visit', visitId, {
            sync_status: 'conflict_resolved',
            conflict_rule: 'Verified source wins',
            conflict_result: 'Server value kept',
        });
        visit.sync_status = 'conflict_resolved';
        visit.conflict_result = 'Server value kept';
        return [visit];
    }

    if (decision === 'keep_mine') {
        const phoneAttendance = readText(visit, 'phone_attendance');

        await updateRow(dataSource, 'field_visit', visitId, {
            attendance: phoneAttendance,
            sync_status: 'sent_to_supervisor',
            conflict_result: 'Phone value sent to supervisor',
        });
        visit.attendance = phoneAttendance;
        visit.sync_status = 'sent_to_supervisor';
        visit.conflict_result = 'Phone value sent to supervisor';
        return [visit];
    }

    throw new Error('decision must be accept_server or keep_mine');
}

export { resolve_sync_conflict, resolveSyncConflictDefinition };
