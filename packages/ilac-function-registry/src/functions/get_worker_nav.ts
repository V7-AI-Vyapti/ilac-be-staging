import type { FunctionDefinition } from '@vyapti/core/function-library';
import { readText, requireDataSource, type Row } from './rows.js';
import {
    PAYLOAD_RETURN,
    currentWorker,
    firstName,
    flagOn,
    initials,
    languageOf,
    rowsForWorker,
    workerIdOf,
} from './worker_context.js';
import { get_worker_home } from './get_worker_home.js';

const getWorkerNavDefinition: FunctionDefinition = {
    function_name: 'get_worker_nav',
    function_description:
        'Return worker navigation groups and badge counts.',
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

async function get_worker_nav(args: {
    dataSource: unknown;
    current_user_email: unknown;
}): Promise<Row> {
    const dataSource = requireDataSource(args.dataSource);
    const worker = await currentWorker(dataSource, args.current_user_email);
    const home = await get_worker_home(args);
    const workerId = workerIdOf(worker);
    const updates = await rowsForWorker(dataSource, 'worker_update', workerId);
    const unseen = countUnseen(updates);
    const fullName = readText(worker, 'full_name');

    return {
        groups: [
            {
                title: 'Overview',
                items: [{ to: 'home', ic: 'home', label: 'Home' }],
            },
            {
                title: 'Services',
                items: [
                    {
                        to: 'schemes',
                        ic: 'volunteer_activism',
                        label: 'Welfare schemes',
                    },
                    { to: 'requests', ic: 'fact_check', label: 'My requests' },
                    {
                        to: 'counselling',
                        ic: 'psychology',
                        label: 'Counselling',
                    },
                ],
            },
            {
                title: 'Work',
                items: [
                    { to: 'jobs', ic: 'work', label: 'Jobs for you' },
                    { to: 'job-mela', ic: 'storefront', label: 'Job mela' },
                    { to: 'my-job', ic: 'work_history', label: 'My job' },
                    {
                        to: 'training',
                        ic: 'school',
                        label: 'Training & options',
                    },
                ],
            },
            {
                title: 'Me & family',
                items: [
                    { to: 'profile', ic: 'badge', label: 'My profile' },
                    {
                        to: 'family',
                        ic: 'family_restroom',
                        label: 'My family',
                    },
                    {
                        to: 'bocw',
                        ic: 'how_to_reg',
                        label: 'BOCW registration',
                    },
                    {
                        to: 'documents',
                        ic: 'folder_open',
                        label: 'My documents',
                    },
                ],
            },
            {
                title: 'Support',
                items: [
                    { to: 'help', ic: 'support_agent', label: 'Help' },
                    {
                        to: 'grievance',
                        ic: 'report',
                        label: 'Raise a grievance',
                    },
                    { to: 'privacy', ic: 'shield', label: 'Privacy & consent' },
                ],
            },
        ],
        bottom: [
            { to: 'home', ic: 'home', label: 'Home' },
            { to: 'schemes', ic: 'volunteer_activism', label: 'Schemes' },
            { to: 'requests', ic: 'fact_check', label: 'My requests' },
            { to: 'jobs', ic: 'work', label: 'Jobs' },
            { to: 'me', ic: 'person', label: 'Me' },
        ],
        unread: home.unreadMessages,
        updatesBadge: unseen,
        pending: home.pendingCount,
        worker: {
            name: firstName(fullName),
            ini: initials(fullName),
            trade: readText(worker, 'trade'),
        },
        signed: true,
        lang: languageOf(worker),
        regOk: flagOn(worker, 'registration_approved'),
    };
}

function countUnseen(updates: Row[]): number {
    let count = 0;

    for (const update of updates) {
        if (readText(update, 'seen_status') !== 'seen') {
            count += 1;
        }
    }

    return count;
}

export { get_worker_nav, getWorkerNavDefinition };
