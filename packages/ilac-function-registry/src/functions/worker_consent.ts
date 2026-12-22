import type { FunctionDefinition } from '@vyapti/core/function-library';
import {
    createRow,
    nowText,
    readText,
    requireDataSource,
    type Row,
} from './rows.js';
import {
    CONSENT_OTP,
    PAYLOAD_RETURN,
    currentWorker,
    flagOn,
    saveWorkerPatch,
    workerCard,
    workerIdOf,
} from './worker_context.js';

const getWorkerConsentDefinition: FunctionDefinition = {
    function_name: 'get_worker_consent',
    function_description:
        'Load registration or referral approval for the signed-in worker.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'type', attribute_data_type: 'string', order: 3 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

const saveWorkerConsentDefinition: FunctionDefinition = {
    function_name: 'save_worker_consent',
    function_description:
        'Save a consent step and record OTP approval for the signed-in worker.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
        { attribute_name: 'step', attribute_data_type: 'string', order: 3 },
        { attribute_name: 'consent', attribute_data_type: 'string', order: 4 },
        { attribute_name: 'method', attribute_data_type: 'string', order: 5 },
        { attribute_name: 'otp', attribute_data_type: 'string', order: 6 },
        { attribute_name: 'type', attribute_data_type: 'string', order: 7 },
        { attribute_name: 'refpick', attribute_data_type: 'string', order: 8 },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

async function get_worker_consent(args: {
    dataSource: unknown;
    current_user_email: unknown;
    type: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const type = readText({ type: args.type }, 'type') === 'ref' ? 'ref' : 'reg';

    return consentPayload(dataSource, worker, type);
}

async function save_worker_consent(args: {
    dataSource: unknown;
    current_user_email: unknown;
    step: unknown;
    consent: unknown;
    method: unknown;
    otp: unknown;
    type: unknown;
    refpick: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const step = readText({ step: args.step }, 'step');
    const type = readText({ type: args.type }, 'type') === 'ref' ? 'ref' : 'reg';

    if (step === 'consent') {
        await saveWorkerPatch(dataSource, worker, {
            consent_checked: truthy(args.consent) ? 'yes' : 'no',
        });
    }

    if (step === 'method') {
        const method = readText({ method: args.method }, 'method') || 'aadhaar';
        await saveWorkerPatch(dataSource, worker, { consent_method: method });
        worker.consent_method = method;
    }

    if (step === 'refpick') {
        await saveWorkerPatch(dataSource, worker, {
            referral_pick: readText({ refpick: args.refpick }, 'refpick'),
        });
    }

    if (step === 'verify') {
        const otp = readText({ otp: args.otp }, 'otp');

        if (otp !== CONSENT_OTP) {
            throw new Error('Enter the 6-digit OTP sent to your mobile.');
        }

        await recordApproval(dataSource, worker, type);
    }

    const refreshed = await currentWorker(dataSource, args.current_user_email);

    return consentPayload(dataSource, refreshed, type);
}

async function recordApproval(
    dataSource: Parameters<typeof currentWorker>[0],
    worker: Row,
    type: string,
): Promise<void> {
    const approvedAt = nowText();
    const reference = type === 'ref' ? 'ESG-88231' : 'ESG-88213';
    const patch: Row = {
        consent_reference: reference,
        consent_approved_at: approvedAt,
        confirmation_channel: 'sms',
    };

    if (type === 'reg') {
        patch.registration_approved = 'yes';
    }

    if (type === 'ref') {
        patch.referral_tv = 'approved';
        patch.referral_nb = 'approved';
    }

    await saveWorkerPatch(dataSource, worker, patch);
    await createRow(dataSource, 'consent_record', {
        worker_id: workerIdOf(worker),
        consent_type: type,
        reference,
        approved_at: approvedAt,
        channel: 'sms',
        status: 'approved',
    });
}

async function consentPayload(
    dataSource: Parameters<typeof currentWorker>[0],
    worker: Row,
    type: string,
): Promise<Row> {
    const last4 = readText(worker, 'aadhaar_last4');

    return {
        type,
        worker: await workerCard(dataSource, worker),
        consent: flagOn(worker, 'consent_checked'),
        aprId: readText(worker, 'consent_method') || 'aadhaar',
        ref: {
            tv: readText(worker, 'referral_tv') || 'wait',
            nb: readText(worker, 'referral_nb') || 'wait',
        },
        refPick: { tv: true, nb: true },
        regOk: flagOn(worker, 'registration_approved'),
        lastRef: [],
        registrationStatus: flagOn(worker, 'registration_verified')
            ? 'Confirmed'
            : 'Provisional',
        methods: [
            {
                value: 'aadhaar',
                label: 'Aadhaar OTP',
                sub: `OTP to the mobile linked with Aadhaar XXXX XXXX ${last4}`,
            },
            {
                value: 'eshram',
                label: 'e-Shram UAN + mobile OTP',
                sub: `OTP to the mobile linked with UAN ${readText(worker, 'uan')}`,
            },
        ],
        referrals: [
            {
                key: 'tv',
                id: 'REF-1190',
                scheme: 'Thalliki Vandanam',
                who: 'For household member',
                benefit: '₹15,000 a year per child',
                status: readText(worker, 'referral_tv') || 'wait',
            },
            {
                key: 'nb',
                id: 'REF-1197',
                scheme: 'NTR Bharosa Pension',
                who: 'For household member',
                benefit: '₹4,000 a month',
                status: readText(worker, 'referral_nb') || 'wait',
            },
        ],
        consentWithdrawn: flagOn(worker, 'consent_withdrawn'),
        consentReference: readText(worker, 'consent_reference') || null,
        approvedAt: readText(worker, 'consent_approved_at') || null,
        confirmationChannel: readText(worker, 'confirmation_channel') || null,
    };
}

function truthy(value: unknown): boolean {
    const text = String(value ?? '').toLowerCase();

    return text === 'true' || text === 'yes' || text === '1';
}

export {
    get_worker_consent,
    getWorkerConsentDefinition,
    save_worker_consent,
    saveWorkerConsentDefinition,
};
