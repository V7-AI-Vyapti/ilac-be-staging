import { ApplyStaffActionController } from '@available-tools/api-builder-tools/api-builder-api/staff-actions/apply_staff_action.api';
import { AuthoriseTripController } from '@available-tools/api-builder-tools/api-builder-api/mela/authorise_trip.api';
import { CheckBocwController } from '@available-tools/api-builder-tools/api-builder-api/registration/check_bocw.api';
import { CloseReferralController } from '@available-tools/api-builder-tools/api-builder-api/referral/close_referral.api';
import { ConfirmBatchScheduleController } from '@available-tools/api-builder-tools/api-builder-api/schedule/confirm_batch_schedule.api';
import { ConfirmPathwayController } from '@available-tools/api-builder-tools/api-builder-api/counselling/confirm_pathway.api';
import { EscalateReferralController } from '@available-tools/api-builder-tools/api-builder-api/referral/escalate_referral.api';
import { ExportWorkerPrivacyController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/export_worker_privacy.api';
import { FixDeficiencyController } from '@available-tools/api-builder-tools/api-builder-api/referral/fix_deficiency.api';
import { GetCurrentWorkerController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_current_worker.api';
import { GetWorkerAvailabilityController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_availability.api';
import { GetWorkerConsentController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_consent.api';
import { GetWorkerCounsellingController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_counselling.api';
import { GetWorkerHelpController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_help.api';
import { GetWorkerHomeController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_home.api';
import { GetWorkerJobMelaController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_job_mela.api';
import { GetWorkerNavController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_nav.api';
import { GetWorkerOfferController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_offer.api';
import { GetWorkerPrivacyController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_privacy.api';
import { ListWorkerCorrectionsController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_corrections.api';
import { ListWorkerDocumentsController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_documents.api';
import { ListWorkerFamilyController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_family.api';
import { ListWorkerFamilyRequestsController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_family_requests.api';
import { ListWorkerGrievancesController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_grievances.api';
import { ListWorkerJobsController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_jobs.api';
import { ListWorkerMessagesController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_messages.api';
import { ListWorkerRequestsController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_requests.api';
import { ListWorkerSchemesController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_schemes.api';
import { ListWorkerTrainingController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_training.api';
import { ListWorkerUpdatesController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_updates.api';
import { MarkWorkerUpdatesSeenController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/mark_worker_updates_seen.api';
import { MatchSchemesController } from '@available-tools/api-builder-tools/api-builder-api/registration/match_schemes.api';
import { ProposeBatchScheduleController } from '@available-tools/api-builder-tools/api-builder-api/schedule/propose_batch_schedule.api';
import { RaiseReferralController } from '@available-tools/api-builder-tools/api-builder-api/referral/raise_referral.api';
import { RecommendPathwayController } from '@available-tools/api-builder-tools/api-builder-api/counselling/recommend_pathway.api';
import { ReconcileTripLegController } from '@available-tools/api-builder-tools/api-builder-api/mela/reconcile_trip_leg.api';
import { RecordManualFallbackController } from '@available-tools/api-builder-tools/api-builder-api/referral/record_manual_fallback.api';
import { RecordSpotOfferController } from '@available-tools/api-builder-tools/api-builder-api/mela/record_spot_offer.api';
import { RecordTrainingController } from '@available-tools/api-builder-tools/api-builder-api/mela/record_training.api';
import { RegisterHouseholdController } from '@available-tools/api-builder-tools/api-builder-api/registration/register_household.api';
import { RegisterMelaController } from '@available-tools/api-builder-tools/api-builder-api/mela/register_mela.api';
import { RegisterWorkerJobMelaController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/register_worker_job_mela.api';
import { ResolveDuplicateController } from '@available-tools/api-builder-tools/api-builder-api/registration/resolve_duplicate.api';
import { ResolveSyncConflictController } from '@available-tools/api-builder-tools/api-builder-api/field/resolve_sync_conflict.api';
import { RunGovernedQueryController } from '@available-tools/api-builder-tools/api-builder-api/mis/run_governed_query.api';
import { RunMisSummaryController } from '@available-tools/api-builder-tools/api-builder-api/mis/run_mis_summary.api';
import { SaveCounsellingController } from '@available-tools/api-builder-tools/api-builder-api/counselling/save_counselling.api';
import { SavePlanController } from '@available-tools/api-builder-tools/api-builder-api/registration/save_plan.api';
import { SaveWorkerAccidentController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_accident.api';
import { SaveWorkerAvailabilityController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_availability.api';
import { SaveWorkerConsentController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_consent.api';
import { SaveWorkerCorrectionController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_correction.api';
import { SaveWorkerCounsellingChangeController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_counselling_change.api';
import { SaveWorkerFamilyRequestController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_family_request.api';
import { SaveWorkerGrievanceController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_grievance.api';
import { SaveWorkerOfferController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_offer.api';
import { SaveWorkerPrivacyController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_privacy.api';
import { SyncFieldVisitController } from '@available-tools/api-builder-tools/api-builder-api/field/sync_field_visit.api';
import { UpdateCurrentWorkerController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/update_current_worker.api';
import { WithdrawWorkerPrivacyController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/withdraw_worker_privacy.api';
import { AskWorkerReferralController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/ask_worker_referral.api';
import { ConfirmWorkerRequestController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/confirm_worker_request.api';
import { DownloadWorkerDocumentController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/download_worker_document.api';
import { GetWorkerDocumentController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_document.api';
import { GetWorkerFamilyMemberController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_family_member.api';
import { GetWorkerJobController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_job.api';
import { GetWorkerMessageController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_message.api';
import { GetWorkerRequestController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_request.api';
import { GetWorkerSchemeController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_scheme.api';
import { MarkWorkerMessageReadController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/mark_worker_message_read.api';
import { SaveWorkerJobInterestController } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_job_interest.api';
import { ApplyStaffActionService } from '@available-tools/api-builder-tools/api-builder-api/staff-actions/apply_staff_action.api';
import { AskWorkerReferralService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/ask_worker_referral.api';
import { AuthoriseTripService } from '@available-tools/api-builder-tools/api-builder-api/mela/authorise_trip.api';
import { CheckBocwService } from '@available-tools/api-builder-tools/api-builder-api/registration/check_bocw.api';
import { CloseReferralService } from '@available-tools/api-builder-tools/api-builder-api/referral/close_referral.api';
import { ConfirmBatchScheduleService } from '@available-tools/api-builder-tools/api-builder-api/schedule/confirm_batch_schedule.api';
import { ConfirmPathwayService } from '@available-tools/api-builder-tools/api-builder-api/counselling/confirm_pathway.api';
import { ConfirmWorkerRequestService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/confirm_worker_request.api';
import { DownloadWorkerDocumentService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/download_worker_document.api';
import { EscalateReferralService } from '@available-tools/api-builder-tools/api-builder-api/referral/escalate_referral.api';
import { ExportWorkerPrivacyService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/export_worker_privacy.api';
import { FixDeficiencyService } from '@available-tools/api-builder-tools/api-builder-api/referral/fix_deficiency.api';
import { GetCurrentWorkerService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_current_worker.api';
import { GetWorkerAvailabilityService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_availability.api';
import { GetWorkerConsentService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_consent.api';
import { GetWorkerCounsellingService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_counselling.api';
import { GetWorkerDocumentService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_document.api';
import { GetWorkerFamilyMemberService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_family_member.api';
import { GetWorkerHelpService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_help.api';
import { GetWorkerHomeService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_home.api';
import { GetWorkerJobMelaService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_job_mela.api';
import { GetWorkerJobService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_job.api';
import { GetWorkerMessageService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_message.api';
import { GetWorkerNavService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_nav.api';
import { GetWorkerOfferService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_offer.api';
import { GetWorkerPrivacyService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_privacy.api';
import { GetWorkerRequestService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_request.api';
import { GetWorkerSchemeService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/get_worker_scheme.api';
import { ListWorkerCorrectionsService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_corrections.api';
import { ListWorkerDocumentsService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_documents.api';
import { ListWorkerFamilyRequestsService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_family_requests.api';
import { ListWorkerFamilyService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_family.api';
import { ListWorkerGrievancesService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_grievances.api';
import { ListWorkerJobsService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_jobs.api';
import { ListWorkerMessagesService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_messages.api';
import { ListWorkerRequestsService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_requests.api';
import { ListWorkerSchemesService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_schemes.api';
import { ListWorkerTrainingService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_training.api';
import { ListWorkerUpdatesService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/list_worker_updates.api';
import { MarkWorkerMessageReadService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/mark_worker_message_read.api';
import { MarkWorkerUpdatesSeenService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/mark_worker_updates_seen.api';
import { MatchSchemesService } from '@available-tools/api-builder-tools/api-builder-api/registration/match_schemes.api';
import { ProposeBatchScheduleService } from '@available-tools/api-builder-tools/api-builder-api/schedule/propose_batch_schedule.api';
import { RaiseReferralService } from '@available-tools/api-builder-tools/api-builder-api/referral/raise_referral.api';
import { RecommendPathwayService } from '@available-tools/api-builder-tools/api-builder-api/counselling/recommend_pathway.api';
import { ReconcileTripLegService } from '@available-tools/api-builder-tools/api-builder-api/mela/reconcile_trip_leg.api';
import { RecordManualFallbackService } from '@available-tools/api-builder-tools/api-builder-api/referral/record_manual_fallback.api';
import { RecordSpotOfferService } from '@available-tools/api-builder-tools/api-builder-api/mela/record_spot_offer.api';
import { RecordTrainingService } from '@available-tools/api-builder-tools/api-builder-api/mela/record_training.api';
import { RegisterHouseholdService } from '@available-tools/api-builder-tools/api-builder-api/registration/register_household.api';
import { RegisterMelaService } from '@available-tools/api-builder-tools/api-builder-api/mela/register_mela.api';
import { RegisterWorkerJobMelaService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/register_worker_job_mela.api';
import { ResolveDuplicateService } from '@available-tools/api-builder-tools/api-builder-api/registration/resolve_duplicate.api';
import { ResolveSyncConflictService } from '@available-tools/api-builder-tools/api-builder-api/field/resolve_sync_conflict.api';
import { RunGovernedQueryService } from '@available-tools/api-builder-tools/api-builder-api/mis/run_governed_query.api';
import { RunMisSummaryService } from '@available-tools/api-builder-tools/api-builder-api/mis/run_mis_summary.api';
import { SaveCounsellingService } from '@available-tools/api-builder-tools/api-builder-api/counselling/save_counselling.api';
import { SavePlanService } from '@available-tools/api-builder-tools/api-builder-api/registration/save_plan.api';
import { SaveWorkerAccidentService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_accident.api';
import { SaveWorkerAvailabilityService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_availability.api';
import { SaveWorkerConsentService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_consent.api';
import { SaveWorkerCorrectionService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_correction.api';
import { SaveWorkerCounsellingChangeService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_counselling_change.api';
import { SaveWorkerFamilyRequestService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_family_request.api';
import { SaveWorkerGrievanceService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_grievance.api';
import { SaveWorkerJobInterestService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_job_interest.api';
import { SaveWorkerOfferService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_offer.api';
import { SaveWorkerPrivacyService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/save_worker_privacy.api';
import { SyncFieldVisitService } from '@available-tools/api-builder-tools/api-builder-api/field/sync_field_visit.api';
import { UpdateCurrentWorkerService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/update_current_worker.api';
import { WithdrawWorkerPrivacyService } from '@available-tools/api-builder-tools/api-builder-api/worker-app/withdraw_worker_privacy.api';

export const apiBuilderApiControllers = [
    ApplyStaffActionController,
    AuthoriseTripController,
    CheckBocwController,
    CloseReferralController,
    ConfirmBatchScheduleController,
    ConfirmPathwayController,
    EscalateReferralController,
    ExportWorkerPrivacyController,
    FixDeficiencyController,
    GetCurrentWorkerController,
    GetWorkerAvailabilityController,
    GetWorkerConsentController,
    GetWorkerCounsellingController,
    GetWorkerHelpController,
    GetWorkerHomeController,
    GetWorkerJobMelaController,
    GetWorkerNavController,
    GetWorkerOfferController,
    GetWorkerPrivacyController,
    ListWorkerCorrectionsController,
    ListWorkerDocumentsController,
    ListWorkerFamilyController,
    ListWorkerFamilyRequestsController,
    ListWorkerGrievancesController,
    ListWorkerJobsController,
    ListWorkerMessagesController,
    ListWorkerRequestsController,
    ListWorkerSchemesController,
    ListWorkerTrainingController,
    ListWorkerUpdatesController,
    MarkWorkerUpdatesSeenController,
    MatchSchemesController,
    ProposeBatchScheduleController,
    RaiseReferralController,
    RecommendPathwayController,
    ReconcileTripLegController,
    RecordManualFallbackController,
    RecordSpotOfferController,
    RecordTrainingController,
    RegisterHouseholdController,
    RegisterMelaController,
    RegisterWorkerJobMelaController,
    ResolveDuplicateController,
    ResolveSyncConflictController,
    RunGovernedQueryController,
    RunMisSummaryController,
    SaveCounsellingController,
    SavePlanController,
    SaveWorkerAccidentController,
    SaveWorkerAvailabilityController,
    SaveWorkerConsentController,
    SaveWorkerCorrectionController,
    SaveWorkerCounsellingChangeController,
    SaveWorkerFamilyRequestController,
    SaveWorkerGrievanceController,
    SaveWorkerOfferController,
    SaveWorkerPrivacyController,
    SyncFieldVisitController,
    UpdateCurrentWorkerController,
    WithdrawWorkerPrivacyController,
    AskWorkerReferralController,
    ConfirmWorkerRequestController,
    DownloadWorkerDocumentController,
    GetWorkerDocumentController,
    GetWorkerFamilyMemberController,
    GetWorkerJobController,
    GetWorkerMessageController,
    GetWorkerRequestController,
    GetWorkerSchemeController,
    MarkWorkerMessageReadController,
    SaveWorkerJobInterestController,
];

export const apiBuilderApiServices = [
    ApplyStaffActionService,
    AskWorkerReferralService,
    AuthoriseTripService,
    CheckBocwService,
    CloseReferralService,
    ConfirmBatchScheduleService,
    ConfirmPathwayService,
    ConfirmWorkerRequestService,
    DownloadWorkerDocumentService,
    EscalateReferralService,
    ExportWorkerPrivacyService,
    FixDeficiencyService,
    GetCurrentWorkerService,
    GetWorkerAvailabilityService,
    GetWorkerConsentService,
    GetWorkerCounsellingService,
    GetWorkerDocumentService,
    GetWorkerFamilyMemberService,
    GetWorkerHelpService,
    GetWorkerHomeService,
    GetWorkerJobMelaService,
    GetWorkerJobService,
    GetWorkerMessageService,
    GetWorkerNavService,
    GetWorkerOfferService,
    GetWorkerPrivacyService,
    GetWorkerRequestService,
    GetWorkerSchemeService,
    ListWorkerCorrectionsService,
    ListWorkerDocumentsService,
    ListWorkerFamilyRequestsService,
    ListWorkerFamilyService,
    ListWorkerGrievancesService,
    ListWorkerJobsService,
    ListWorkerMessagesService,
    ListWorkerRequestsService,
    ListWorkerSchemesService,
    ListWorkerTrainingService,
    ListWorkerUpdatesService,
    MarkWorkerMessageReadService,
    MarkWorkerUpdatesSeenService,
    MatchSchemesService,
    ProposeBatchScheduleService,
    RaiseReferralService,
    RecommendPathwayService,
    ReconcileTripLegService,
    RecordManualFallbackService,
    RecordSpotOfferService,
    RecordTrainingService,
    RegisterHouseholdService,
    RegisterMelaService,
    RegisterWorkerJobMelaService,
    ResolveDuplicateService,
    ResolveSyncConflictService,
    RunGovernedQueryService,
    RunMisSummaryService,
    SaveCounsellingService,
    SavePlanService,
    SaveWorkerAccidentService,
    SaveWorkerAvailabilityService,
    SaveWorkerConsentService,
    SaveWorkerCorrectionService,
    SaveWorkerCounsellingChangeService,
    SaveWorkerFamilyRequestService,
    SaveWorkerGrievanceService,
    SaveWorkerJobInterestService,
    SaveWorkerOfferService,
    SaveWorkerPrivacyService,
    SyncFieldVisitService,
    UpdateCurrentWorkerService,
    WithdrawWorkerPrivacyService,
];
