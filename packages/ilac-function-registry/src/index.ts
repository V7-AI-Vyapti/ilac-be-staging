import type {
    FunctionDefinition,
    RegisteredFunction,
} from '@vyapti/core/function-library';
import {
    authorise_trip,
    authoriseTripDefinition,
} from './functions/authorise_trip.js';
import { check_bocw, checkBocwDefinition } from './functions/check_bocw.js';
import {
    close_referral,
    closeReferralDefinition,
} from './functions/close_referral.js';
import {
    confirm_batch_schedule,
    confirmBatchScheduleDefinition,
} from './functions/confirm_batch_schedule.js';
import {
    confirm_pathway,
    confirmPathwayDefinition,
} from './functions/confirm_pathway.js';
import {
    escalate_referral,
    escalateReferralDefinition,
} from './functions/escalate_referral.js';
import {
    fix_deficiency,
    fixDeficiencyDefinition,
} from './functions/fix_deficiency.js';
import {
    match_schemes,
    matchSchemesDefinition,
} from './functions/match_schemes.js';
import {
    propose_batch_schedule,
    proposeBatchScheduleDefinition,
} from './functions/propose_batch_schedule.js';
import {
    raise_referral,
    raiseReferralDefinition,
} from './functions/raise_referral.js';
import {
    recommend_pathway,
    recommendPathwayDefinition,
} from './functions/recommend_pathway.js';
import {
    reconcile_trip_leg,
    reconcileTripLegDefinition,
} from './functions/reconcile_trip_leg.js';
import {
    record_manual_fallback,
    recordManualFallbackDefinition,
} from './functions/record_manual_fallback.js';
import {
    record_spot_offer,
    recordSpotOfferDefinition,
} from './functions/record_spot_offer.js';
import {
    record_training,
    recordTrainingDefinition,
} from './functions/record_training.js';
import {
    register_household,
    registerHouseholdDefinition,
} from './functions/register_household.js';
import {
    register_mela,
    registerMelaDefinition,
} from './functions/register_mela.js';
import {
    resolve_duplicate,
    resolveDuplicateDefinition,
} from './functions/resolve_duplicate.js';
import {
    resolve_sync_conflict,
    resolveSyncConflictDefinition,
} from './functions/resolve_sync_conflict.js';
import {
    run_governed_query,
    runGovernedQueryDefinition,
} from './functions/run_governed_query.js';
import {
    run_mis_summary,
    runMisSummaryDefinition,
} from './functions/run_mis_summary.js';
import {
    save_counselling,
    saveCounsellingDefinition,
} from './functions/save_counselling.js';
import { save_plan, savePlanDefinition } from './functions/save_plan.js';
import {
    sync_field_visit,
    syncFieldVisitDefinition,
} from './functions/sync_field_visit.js';
import { workerFunctionRegistry } from './worker_registry.js';
import { apply_staff_action } from './functions/apply_staff_action.js';
import { get_current_worker } from './functions/get_current_worker.js';
import { get_worker_home } from './functions/get_worker_home.js';
import { get_worker_nav } from './functions/get_worker_nav.js';
import { update_current_worker } from './functions/update_current_worker.js';
import {
    get_worker_consent,
    save_worker_consent,
} from './functions/worker_consent.js';
import {
    get_worker_counselling,
    save_worker_counselling_change,
} from './functions/worker_counselling_view.js';
import {
    get_worker_family_member,
    list_worker_family,
    list_worker_family_requests,
    save_worker_family_request,
} from './functions/worker_family.js';
import {
    download_worker_document,
    export_worker_privacy,
    get_worker_document,
    get_worker_help,
    get_worker_message,
    get_worker_privacy,
    list_worker_documents,
    list_worker_grievances,
    list_worker_messages,
    list_worker_training,
    list_worker_updates,
    mark_worker_message_read,
    mark_worker_updates_seen,
    save_worker_accident,
    save_worker_grievance,
    save_worker_privacy,
    withdraw_worker_privacy,
} from './functions/worker_info.js';
import {
    get_worker_job,
    get_worker_job_mela,
    get_worker_offer,
    list_worker_jobs,
    register_worker_job_mela,
    save_worker_job_interest,
    save_worker_offer,
} from './functions/worker_jobs.js';
import {
    get_worker_availability,
    list_worker_corrections,
    save_worker_availability,
    save_worker_correction,
} from './functions/worker_profile.js';
import {
    confirm_worker_request,
    get_worker_request,
    list_worker_requests,
} from './functions/worker_requests.js';
import {
    ask_worker_referral,
    get_worker_scheme,
    list_worker_schemes,
} from './functions/worker_schemes.js';

function executeRegister(args: Record<string, unknown>): Promise<unknown> {
    return register_household({
        dataSource: args.dataSource,
        full_name: args.full_name,
        phone: args.phone,
        date_of_birth: args.date_of_birth,
        gender: args.gender,
        age: args.age,
        state: args.state,
        district: args.district,
        training_centre: args.training_centre,
        address: args.address,
        location: args.location,
        trade: args.trade,
        bocw_registration_no: args.bocw_registration_no,
        education: args.education,
        aadhaar_number: args.aadhaar_number,
        aadhaar_last4: args.aadhaar_last4,
        father_name: args.father_name,
        candidate_photo: args.candidate_photo,
        aadhaar_photo: args.aadhaar_photo,
        house_type: args.house_type,
        monthly_income: args.monthly_income,
        ration_card: args.ration_card,
        bank_account: args.bank_account,
        children_in_school: args.children_in_school,
        health_cover: args.health_cover,
        migration: args.migration,
        family: args.family,
    });
}

function executeResolve(args: Record<string, unknown>): Promise<unknown> {
    return resolve_duplicate({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
        decision: args.decision,
        reason: args.reason,
    });
}

function executeMatch(args: Record<string, unknown>): Promise<unknown> {
    return match_schemes({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
    });
}

function executeSavePlan(args: Record<string, unknown>): Promise<unknown> {
    return save_plan({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
        plan: args.plan,
        otp: args.otp,
    });
}

function executeCheckBocw(args: Record<string, unknown>): Promise<unknown> {
    return check_bocw({
        dataSource: args.dataSource,
        bocw_registration_no: args.bocw_registration_no,
        full_name: args.full_name,
        phone: args.phone,
    });
}

function executeSync(args: Record<string, unknown>): Promise<unknown> {
    return sync_field_visit({
        dataSource: args.dataSource,
        client_id: args.client_id,
        worker_id: args.worker_id,
        worksite_id: args.worksite_id,
        visit_type: args.visit_type,
        note: args.note,
        attendance: args.attendance,
        source: args.source,
        captured_at: args.captured_at,
        district: args.district,
    });
}

function executeConflict(args: Record<string, unknown>): Promise<unknown> {
    return resolve_sync_conflict({
        dataSource: args.dataSource,
        client_id: args.client_id,
        decision: args.decision,
    });
}

function executeRaise(args: Record<string, unknown>): Promise<unknown> {
    return raise_referral({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
        dependent_name: args.dependent_name,
        scheme_name: args.scheme_name,
        district: args.district,
        due_at: args.due_at,
    });
}

function executeDeficiency(args: Record<string, unknown>): Promise<unknown> {
    return fix_deficiency({
        dataSource: args.dataSource,
        referral_id: args.referral_id,
        deficiency: args.deficiency,
        action: args.action,
    });
}

function executeFallback(args: Record<string, unknown>): Promise<unknown> {
    return record_manual_fallback({
        dataSource: args.dataSource,
        referral_id: args.referral_id,
        acknowledgement: args.acknowledgement,
    });
}

function executeEscalate(args: Record<string, unknown>): Promise<unknown> {
    return escalate_referral({
        dataSource: args.dataSource,
        referral_id: args.referral_id,
    });
}

function executeClose(args: Record<string, unknown>): Promise<unknown> {
    return close_referral({
        dataSource: args.dataSource,
        referral_id: args.referral_id,
        decision: args.decision,
        closure: args.closure,
    });
}

function executeMela(args: Record<string, unknown>): Promise<unknown> {
    return register_mela({
        dataSource: args.dataSource,
        job_mela_id: args.job_mela_id,
        worker_id: args.worker_id,
        preferred_employers: args.preferred_employers,
    });
}

function executeOffer(args: Record<string, unknown>): Promise<unknown> {
    return record_spot_offer({
        dataSource: args.dataSource,
        placement_id: args.placement_id,
        role: args.role,
        wage: args.wage,
        worksite: args.worksite,
    });
}

function executeTraining(args: Record<string, unknown>): Promise<unknown> {
    return record_training({
        dataSource: args.dataSource,
        placement_id: args.placement_id,
        training: args.training,
    });
}

function executeTrip(args: Record<string, unknown>): Promise<unknown> {
    return authorise_trip({
        dataSource: args.dataSource,
        placement_id: args.placement_id,
        trip_code: args.trip_code,
        manifest_count: args.manifest_count,
    });
}

function executeLeg(args: Record<string, unknown>): Promise<unknown> {
    return reconcile_trip_leg({
        dataSource: args.dataSource,
        placement_id: args.placement_id,
        leg: args.leg,
        count: args.count,
    });
}

function executeCounselling(args: Record<string, unknown>): Promise<unknown> {
    return save_counselling({
        dataSource: args.dataSource,
        worker_id: args.worker_id,
        dependent_id: args.dependent_id,
        counsellor_name: args.counsellor_name,
        notes: args.notes,
        chosen_path: args.chosen_path,
        referral_code: args.referral_code,
        milestones: args.milestones,
        follow_up: args.follow_up,
        outcome: args.outcome,
    });
}

function executeRecommend(args: Record<string, unknown>): Promise<unknown> {
    return recommend_pathway({
        dataSource: args.dataSource,
        from_code: args.from_code,
        to_code: args.to_code,
    });
}

function executeConfirmPath(args: Record<string, unknown>): Promise<unknown> {
    return confirm_pathway({
        dataSource: args.dataSource,
        counselling_id: args.counselling_id,
        path: args.path,
        weeks: args.weeks,
    });
}

function executeSummary(args: Record<string, unknown>): Promise<unknown> {
    return run_mis_summary({
        dataSource: args.dataSource,
        scope: args.scope,
        district: args.district,
    });
}

function executeQuery(args: Record<string, unknown>): Promise<unknown> {
    return run_governed_query({
        dataSource: args.dataSource,
        scope: args.scope,
        district: args.district,
        subject: args.subject,
    });
}

function executePropose(args: Record<string, unknown>): Promise<unknown> {
    return propose_batch_schedule({
        dataSource: args.dataSource,
    });
}

function executeConfirmSchedule(args: Record<string, unknown>): Promise<unknown> {
    return confirm_batch_schedule({
        dataSource: args.dataSource,
    });
}

const functionRegistry = {
    register_household: {
        definition: registerHouseholdDefinition,
        execute: executeRegister,
    },
    resolve_duplicate: {
        definition: resolveDuplicateDefinition,
        execute: executeResolve,
    },
    match_schemes: {
        definition: matchSchemesDefinition,
        execute: executeMatch,
    },
    save_plan: {
        definition: savePlanDefinition,
        execute: executeSavePlan,
    },
    check_bocw: {
        definition: checkBocwDefinition,
        execute: executeCheckBocw,
    },
    sync_field_visit: {
        definition: syncFieldVisitDefinition,
        execute: executeSync,
    },
    resolve_sync_conflict: {
        definition: resolveSyncConflictDefinition,
        execute: executeConflict,
    },
    raise_referral: {
        definition: raiseReferralDefinition,
        execute: executeRaise,
    },
    fix_deficiency: {
        definition: fixDeficiencyDefinition,
        execute: executeDeficiency,
    },
    record_manual_fallback: {
        definition: recordManualFallbackDefinition,
        execute: executeFallback,
    },
    escalate_referral: {
        definition: escalateReferralDefinition,
        execute: executeEscalate,
    },
    close_referral: {
        definition: closeReferralDefinition,
        execute: executeClose,
    },
    register_mela: {
        definition: registerMelaDefinition,
        execute: executeMela,
    },
    record_spot_offer: {
        definition: recordSpotOfferDefinition,
        execute: executeOffer,
    },
    record_training: {
        definition: recordTrainingDefinition,
        execute: executeTraining,
    },
    authorise_trip: {
        definition: authoriseTripDefinition,
        execute: executeTrip,
    },
    reconcile_trip_leg: {
        definition: reconcileTripLegDefinition,
        execute: executeLeg,
    },
    save_counselling: {
        definition: saveCounsellingDefinition,
        execute: executeCounselling,
    },
    recommend_pathway: {
        definition: recommendPathwayDefinition,
        execute: executeRecommend,
    },
    confirm_pathway: {
        definition: confirmPathwayDefinition,
        execute: executeConfirmPath,
    },
    run_mis_summary: {
        definition: runMisSummaryDefinition,
        execute: executeSummary,
    },
    run_governed_query: {
        definition: runGovernedQueryDefinition,
        execute: executeQuery,
    },
    propose_batch_schedule: {
        definition: proposeBatchScheduleDefinition,
        execute: executePropose,
    },
    confirm_batch_schedule: {
        definition: confirmBatchScheduleDefinition,
        execute: executeConfirmSchedule,
    },
    ...workerFunctionRegistry,
} satisfies Record<string, RegisteredFunction>;

const functionDefinitions: FunctionDefinition[] = [];

for (const entry of Object.values(functionRegistry)) {
    functionDefinitions.push(entry.definition);
}

export {
    apply_staff_action,
    ask_worker_referral,
    authorise_trip,
    check_bocw,
    close_referral,
    confirm_batch_schedule,
    confirm_pathway,
    confirm_worker_request,
    download_worker_document,
    escalate_referral,
    export_worker_privacy,
    fix_deficiency,
    functionDefinitions,
    functionRegistry,
    get_current_worker,
    get_worker_availability,
    get_worker_consent,
    get_worker_counselling,
    get_worker_document,
    get_worker_family_member,
    get_worker_help,
    get_worker_home,
    get_worker_job,
    get_worker_job_mela,
    get_worker_message,
    get_worker_nav,
    get_worker_offer,
    get_worker_privacy,
    get_worker_request,
    get_worker_scheme,
    list_worker_corrections,
    list_worker_documents,
    list_worker_family,
    list_worker_family_requests,
    list_worker_grievances,
    list_worker_jobs,
    list_worker_messages,
    list_worker_requests,
    list_worker_schemes,
    list_worker_training,
    list_worker_updates,
    mark_worker_message_read,
    mark_worker_updates_seen,
    match_schemes,
    propose_batch_schedule,
    raise_referral,
    recommend_pathway,
    reconcile_trip_leg,
    record_manual_fallback,
    record_spot_offer,
    record_training,
    register_household,
    register_mela,
    register_worker_job_mela,
    resolve_duplicate,
    resolve_sync_conflict,
    run_governed_query,
    run_mis_summary,
    save_counselling,
    save_plan,
    save_worker_accident,
    save_worker_availability,
    save_worker_consent,
    save_worker_correction,
    save_worker_counselling_change,
    save_worker_family_request,
    save_worker_grievance,
    save_worker_job_interest,
    save_worker_offer,
    save_worker_privacy,
    sync_field_visit,
    update_current_worker,
    withdraw_worker_privacy,
};
