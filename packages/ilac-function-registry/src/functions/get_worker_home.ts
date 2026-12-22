import type { FunctionDefinition } from '@vyapti/core/function-library';
import { readText, requireDataSource, type Row } from './rows.js';
import {
    PAYLOAD_RETURN,
    bocwState,
    currentWorker,
    firstName,
    flagOn,
    initials,
    rowsForWorker,
    uniqueDependents,
    workerCard,
    workerIdOf,
} from './worker_context.js';

const getWorkerHomeDefinition: FunctionDefinition = {
    function_name: 'get_worker_home',
    function_description:
        'Return home actions, counts, and household summary for the signed-in worker.',
    function_attributes: [
        { attribute_name: 'dataSource', attribute_data_type: 'object', order: 1 },
        {
            attribute_name: 'current_user_email',
            attribute_data_type: 'string',
            order: 2,
        },
    ],
    function_returns: PAYLOAD_RETURN,
    is_async: true,
};

async function get_worker_home(args: {
    dataSource: unknown;
    current_user_email: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const workerId = workerIdOf(worker);
    const dependents = uniqueDependents(
        await rowsForWorker(dataSource, 'dependent', workerId),
    );
    const messages = await rowsForWorker(dataSource, 'worker_message', workerId);
    const placements = await rowsForWorker(dataSource, 'placement', workerId);
    const actions = homeActions(worker, placements);
    const unreadMessages = countUnread(messages);
    const pendingCount = actions.length;
    const progressCount = await countProgress(dataSource, workerId);

    return {
        worker: await workerCard(dataSource, worker),
        pendingCount,
        progressCount,
        sanctioned: '₹1,200',
        unreadMessages,
        regOk: flagOn(worker, 'registration_approved'),
        bocwRegistered: bocwState(worker) === 'registered',
        melaRegistered: placements.length > 0,
        actions,
        family: familySummary(dependents, worker),
        services: [
            { to: 'schemes', ic: 'volunteer_activism', label: 'Welfare schemes' },
            { to: 'jobs', ic: 'work', label: 'Jobs for you' },
            { to: 'counselling', ic: 'psychology', label: 'Counselling' },
            { to: 'help', ic: 'support_agent', label: 'Help' },
        ],
        comingUp: comingUp(worker, placements),
    };
}

function homeActions(worker: Row, placements: Row[]): Row[] {
    const actions: Row[] = [];

    if (!flagOn(worker, 'registration_approved')) {
        actions.push({
            ic: 'badge',
            title: 'Approve your ILAC registration',
            subtitle: 'Link sent by SMS · Aadhaar OTP',
            to: 'approve',
            arg: 'reg',
        });
    }

    const waitingReferrals =
        (readText(worker, 'referral_tv') || 'wait') === 'wait' ||
        (readText(worker, 'referral_nb') || 'wait') === 'wait';

    if (waitingReferrals) {
        actions.push({
            ic: 'volunteer_activism',
            title: 'Approve 2 scheme referrals',
            subtitle: 'Thalliki Vandanam · NTR Bharosa Pension',
            to: 'approve',
            arg: 'ref',
        });
    }

    const pendingOffer = placements.find(function pending(row) {
        return readText(row, 'status') === 'offered';
    });

    if (pendingOffer || (readText(worker, 'offer_status') || 'pending') === 'pending') {
        if (pendingOffer) {
            actions.push({
                ic: 'work',
                title: 'Answer your job offer',
                subtitle: `${readText(pendingOffer, 'worksite')} · ${readText(pendingOffer, 'role')} · ${readText(pendingOffer, 'wage')}`,
                to: 'my-job',
            });
        }
    }

    return actions;
}

function countUnread(messages: Row[]): number {
    let count = 0;

    for (const message of messages) {
        if (readText(message, 'read_status') !== 'read') {
            count += 1;
        }
    }

    return count;
}

async function countProgress(
    dataSource: Parameters<typeof rowsForWorker>[0],
    workerId: number,
): Promise<number> {
    const referrals = await rowsForWorker(dataSource, 'referral', workerId);
    let count = 0;

    for (const referral of referrals) {
        const status = readText(referral, 'clock_status');

        if (status !== 'closed' && status !== 'done') {
            count += 1;
        }
    }

    return count;
}

function familySummary(dependents: Row[], worker: Row): Row[] {
    const rows: Row[] = [];
    const waiting =
        (readText(worker, 'referral_tv') || 'wait') === 'wait';

    for (const dependent of dependents) {
        const fullName = readText(dependent, 'full_name');
        const relationship = readText(dependent, 'relationship');

        rows.push({
            k: String(dependent.dependent_id ?? fullName),
            first: firstName(fullName),
            ini: initials(fullName),
            col: '#c2185b',
            rel: relationship,
            subtitle: `${relationship} · household`,
            approve: waiting && relationship.toLowerCase() === 'wife',
        });
    }

    return rows;
}

function comingUp(worker: Row, placements: Row[]): Row[] {
    const items: Row[] = [
        {
            ic: 'psychology',
            title: 'Counselling',
            sub: 'Ask for a session with the counsellor',
            to: 'counselling',
        },
        {
            ic: 'storefront',
            title: 'Construction Job Mela',
            sub: 'Govt ITI ground Vijayawada',
            to: 'job-mela',
            right: placements.length > 0 ? 'Registered' : undefined,
        },
    ];

    if (!flagOn(worker, 'scholarship_confirmed')) {
        items.push({
            ic: 'school',
            title: 'Scholarship payment',
            sub: 'Confirm when the amount reaches the account',
            to: 'requests',
        });
    }

    return items;
}

export { get_worker_home, getWorkerHomeDefinition };
