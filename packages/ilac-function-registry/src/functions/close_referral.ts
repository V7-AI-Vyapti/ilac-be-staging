import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    RECORDS_RETURN,
    readId,
    readText,
    requireDataSource,
    rowOrThrow,
    updateRow,
    type Row,
} from './rows.js';

const closeReferralDefinition: FunctionDefinition = {
    function_name: 'close_referral',
    function_description: 'Close a referral after the decision is verified.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        { attribute_name: 'referral_id', attribute_data_type: 'number', order: 2 },
        { attribute_name: 'decision', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'closure', attribute_data_type: 'string', order: 4 },
    ],
    function_returns: RECORDS_RETURN,
    is_async: true,
};

async function close_referral(args: {
    dataSource: unknown;
    referral_id: unknown;
    decision: unknown;
    closure: unknown;
}): Promise<Row[]> {
    const dataSource = requireDataSource(args.dataSource);
    const referralId = readId({ referral_id: args.referral_id }, 'referral_id');
    const decision = readText({ decision: args.decision }, 'decision');
    const closure = readText({ closure: args.closure }, 'closure');
    const referral = await rowOrThrow(dataSource, 'referral', referralId);

    if (!decision || !closure) {
        throw new Error('decision and closure are required');
    }

    if (readText(referral, 'clock_status') === 'paused') {
        throw new Error('resubmit the deficiency before closing');
    }

    await updateRow(dataSource, 'referral', referralId, {
        decision,
        closure,
        clock_status: 'closed',
    });
    referral.decision = decision;
    referral.closure = closure;
    referral.clock_status = 'closed';
    return [referral];
}

export { close_referral, closeReferralDefinition };
