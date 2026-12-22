import type { RegisteredFunction } from '@vyapti/core/function-library';
import {
    apply_staff_action,
    applyStaffActionDefinition,
} from './functions/apply_staff_action.js';
import {
    get_current_worker,
    getCurrentWorkerDefinition,
} from './functions/get_current_worker.js';
import {
    get_worker_home,
    getWorkerHomeDefinition,
} from './functions/get_worker_home.js';
import {
    get_worker_nav,
    getWorkerNavDefinition,
} from './functions/get_worker_nav.js';
import {
    update_current_worker,
    updateCurrentWorkerDefinition,
} from './functions/update_current_worker.js';
import {
    get_worker_consent,
    getWorkerConsentDefinition,
    save_worker_consent,
    saveWorkerConsentDefinition,
} from './functions/worker_consent.js';
import {
    get_worker_counselling,
    getWorkerCounsellingDefinition,
    save_worker_counselling_change,
    saveWorkerCounsellingChangeDefinition,
} from './functions/worker_counselling_view.js';
import {
    get_worker_family_member,
    getWorkerFamilyMemberDefinition,
    list_worker_family,
    list_worker_family_requests,
    listWorkerFamilyDefinition,
    listWorkerFamilyRequestsDefinition,
    save_worker_family_request,
    saveWorkerFamilyRequestDefinition,
} from './functions/worker_family.js';
import {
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
} from './functions/worker_info.js';
import {
    get_worker_job,
    get_worker_job_mela,
    get_worker_offer,
    getWorkerJobDefinition,
    getWorkerJobMelaDefinition,
    getWorkerOfferDefinition,
    list_worker_jobs,
    listWorkerJobsDefinition,
    register_worker_job_mela,
    registerWorkerJobMelaDefinition,
    save_worker_job_interest,
    save_worker_offer,
    saveWorkerJobInterestDefinition,
    saveWorkerOfferDefinition,
} from './functions/worker_jobs.js';
import {
    get_worker_availability,
    getWorkerAvailabilityDefinition,
    list_worker_corrections,
    listWorkerCorrectionsDefinition,
    save_worker_availability,
    save_worker_correction,
    saveWorkerAvailabilityDefinition,
    saveWorkerCorrectionDefinition,
} from './functions/worker_profile.js';
import {
    confirm_worker_request,
    confirmWorkerRequestDefinition,
    get_worker_request,
    getWorkerRequestDefinition,
    list_worker_requests,
    listWorkerRequestsDefinition,
} from './functions/worker_requests.js';
import {
    ask_worker_referral,
    askWorkerReferralDefinition,
    get_worker_scheme,
    getWorkerSchemeDefinition,
    list_worker_schemes,
    listWorkerSchemesDefinition,
} from './functions/worker_schemes.js';

function executeWorker(
    run: (args: never) => Promise<unknown>,
): (args: Record<string, unknown>) => Promise<unknown> {
    return function execute(args: Record<string, unknown>): Promise<unknown> {
        return run(args as never);
    };
}

const workerFunctionRegistry = {
    get_current_worker: {
        definition: getCurrentWorkerDefinition,
        execute: executeWorker(get_current_worker),
    },
    update_current_worker: {
        definition: updateCurrentWorkerDefinition,
        execute: executeWorker(update_current_worker),
    },
    get_worker_home: {
        definition: getWorkerHomeDefinition,
        execute: executeWorker(get_worker_home),
    },
    get_worker_nav: {
        definition: getWorkerNavDefinition,
        execute: executeWorker(get_worker_nav),
    },
    get_worker_consent: {
        definition: getWorkerConsentDefinition,
        execute: executeWorker(get_worker_consent),
    },
    save_worker_consent: {
        definition: saveWorkerConsentDefinition,
        execute: executeWorker(save_worker_consent),
    },
    list_worker_requests: {
        definition: listWorkerRequestsDefinition,
        execute: executeWorker(list_worker_requests),
    },
    get_worker_request: {
        definition: getWorkerRequestDefinition,
        execute: executeWorker(get_worker_request),
    },
    confirm_worker_request: {
        definition: confirmWorkerRequestDefinition,
        execute: executeWorker(confirm_worker_request),
    },
    list_worker_schemes: {
        definition: listWorkerSchemesDefinition,
        execute: executeWorker(list_worker_schemes),
    },
    get_worker_scheme: {
        definition: getWorkerSchemeDefinition,
        execute: executeWorker(get_worker_scheme),
    },
    ask_worker_referral: {
        definition: askWorkerReferralDefinition,
        execute: executeWorker(ask_worker_referral),
    },
    list_worker_family: {
        definition: listWorkerFamilyDefinition,
        execute: executeWorker(list_worker_family),
    },
    get_worker_family_member: {
        definition: getWorkerFamilyMemberDefinition,
        execute: executeWorker(get_worker_family_member),
    },
    list_worker_family_requests: {
        definition: listWorkerFamilyRequestsDefinition,
        execute: executeWorker(list_worker_family_requests),
    },
    save_worker_family_request: {
        definition: saveWorkerFamilyRequestDefinition,
        execute: executeWorker(save_worker_family_request),
    },
    list_worker_corrections: {
        definition: listWorkerCorrectionsDefinition,
        execute: executeWorker(list_worker_corrections),
    },
    save_worker_correction: {
        definition: saveWorkerCorrectionDefinition,
        execute: executeWorker(save_worker_correction),
    },
    get_worker_availability: {
        definition: getWorkerAvailabilityDefinition,
        execute: executeWorker(get_worker_availability),
    },
    save_worker_availability: {
        definition: saveWorkerAvailabilityDefinition,
        execute: executeWorker(save_worker_availability),
    },
    get_worker_counselling: {
        definition: getWorkerCounsellingDefinition,
        execute: executeWorker(get_worker_counselling),
    },
    save_worker_counselling_change: {
        definition: saveWorkerCounsellingChangeDefinition,
        execute: executeWorker(save_worker_counselling_change),
    },
    list_worker_jobs: {
        definition: listWorkerJobsDefinition,
        execute: executeWorker(list_worker_jobs),
    },
    get_worker_job: {
        definition: getWorkerJobDefinition,
        execute: executeWorker(get_worker_job),
    },
    save_worker_job_interest: {
        definition: saveWorkerJobInterestDefinition,
        execute: executeWorker(save_worker_job_interest),
    },
    get_worker_job_mela: {
        definition: getWorkerJobMelaDefinition,
        execute: executeWorker(get_worker_job_mela),
    },
    register_worker_job_mela: {
        definition: registerWorkerJobMelaDefinition,
        execute: executeWorker(register_worker_job_mela),
    },
    get_worker_offer: {
        definition: getWorkerOfferDefinition,
        execute: executeWorker(get_worker_offer),
    },
    save_worker_offer: {
        definition: saveWorkerOfferDefinition,
        execute: executeWorker(save_worker_offer),
    },
    list_worker_documents: {
        definition: listWorkerDocumentsDefinition,
        execute: executeWorker(list_worker_documents),
    },
    get_worker_document: {
        definition: getWorkerDocumentDefinition,
        execute: executeWorker(get_worker_document),
    },
    download_worker_document: {
        definition: downloadWorkerDocumentDefinition,
        execute: executeWorker(download_worker_document),
    },
    list_worker_training: {
        definition: listWorkerTrainingDefinition,
        execute: executeWorker(list_worker_training),
    },
    list_worker_messages: {
        definition: listWorkerMessagesDefinition,
        execute: executeWorker(list_worker_messages),
    },
    get_worker_message: {
        definition: getWorkerMessageDefinition,
        execute: executeWorker(get_worker_message),
    },
    mark_worker_message_read: {
        definition: markWorkerMessageReadDefinition,
        execute: executeWorker(mark_worker_message_read),
    },
    list_worker_updates: {
        definition: listWorkerUpdatesDefinition,
        execute: executeWorker(list_worker_updates),
    },
    mark_worker_updates_seen: {
        definition: markWorkerUpdatesSeenDefinition,
        execute: executeWorker(mark_worker_updates_seen),
    },
    get_worker_help: {
        definition: getWorkerHelpDefinition,
        execute: executeWorker(get_worker_help),
    },
    list_worker_grievances: {
        definition: listWorkerGrievancesDefinition,
        execute: executeWorker(list_worker_grievances),
    },
    save_worker_grievance: {
        definition: saveWorkerGrievanceDefinition,
        execute: executeWorker(save_worker_grievance),
    },
    save_worker_accident: {
        definition: saveWorkerAccidentDefinition,
        execute: executeWorker(save_worker_accident),
    },
    get_worker_privacy: {
        definition: getWorkerPrivacyDefinition,
        execute: executeWorker(get_worker_privacy),
    },
    save_worker_privacy: {
        definition: saveWorkerPrivacyDefinition,
        execute: executeWorker(save_worker_privacy),
    },
    export_worker_privacy: {
        definition: exportWorkerPrivacyDefinition,
        execute: executeWorker(export_worker_privacy),
    },
    withdraw_worker_privacy: {
        definition: withdrawWorkerPrivacyDefinition,
        execute: executeWorker(withdraw_worker_privacy),
    },
    apply_staff_action: {
        definition: applyStaffActionDefinition,
        execute: executeWorker(apply_staff_action),
    },
} satisfies Record<string, RegisteredFunction>;

export { workerFunctionRegistry };
