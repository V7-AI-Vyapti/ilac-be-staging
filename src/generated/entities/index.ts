import { buildEntitySchema } from '@vyapti/core';
import { AccidentReport } from './accident_report.entity';
import { AssessmentBatch } from './assessment_batch.entity';
import { AuditLog } from './audit_log.entity';
import { BocwRegister } from './bocw_register.entity';
import { ConsentRecord } from './consent_record.entity';
import { Counselling } from './counselling.entity';
import { CounsellingChange } from './counselling_change.entity';
import { Dependent } from './dependent.entity';
import { EmployerDemand } from './employer_demand.entity';
import { FamilyMemberRequest } from './family_member_request.entity';
import { FamilyVisitRequest } from './family_visit_request.entity';
import { FieldVisit } from './field_visit.entity';
import { Grievance } from './grievance.entity';
import { JobInterest } from './job_interest.entity';
import { JobMela } from './job_mela.entity';
import { JobRole } from './job_role.entity';
import { Journey } from './journey.entity';
import { JourneyStep } from './journey_step.entity';
import { Placement } from './placement.entity';
import { PrivacyChoice } from './privacy_choice.entity';
import { ProfileCorrection } from './profile_correction.entity';
import { Qualification } from './qualification.entity';
import { Referral } from './referral.entity';
import { ReferralAsk } from './referral_ask.entity';
import { Report } from './report.entity';
import { Scheme } from './scheme.entity';
import { SchemeMatch } from './scheme_match.entity';
import { SkillLink } from './skill_link.entity';
import { Worker } from './worker.entity';
import { WorkerAvailability } from './worker_availability.entity';
import { WorkerDocument } from './worker_document.entity';
import { WorkerMessage } from './worker_message.entity';
import { WorkerUpdate } from './worker_update.entity';
import { Worksite } from './worksite.entity';

export const entitySchemas = [
    buildEntitySchema(AccidentReport),
    buildEntitySchema(AssessmentBatch),
    buildEntitySchema(AuditLog),
    buildEntitySchema(BocwRegister),
    buildEntitySchema(ConsentRecord),
    buildEntitySchema(Counselling),
    buildEntitySchema(CounsellingChange),
    buildEntitySchema(Dependent),
    buildEntitySchema(EmployerDemand),
    buildEntitySchema(FamilyMemberRequest),
    buildEntitySchema(FamilyVisitRequest),
    buildEntitySchema(FieldVisit),
    buildEntitySchema(Grievance),
    buildEntitySchema(JobInterest),
    buildEntitySchema(JobMela),
    buildEntitySchema(JobRole),
    buildEntitySchema(Journey),
    buildEntitySchema(JourneyStep),
    buildEntitySchema(Placement),
    buildEntitySchema(PrivacyChoice),
    buildEntitySchema(ProfileCorrection),
    buildEntitySchema(Qualification),
    buildEntitySchema(Referral),
    buildEntitySchema(ReferralAsk),
    buildEntitySchema(Report),
    buildEntitySchema(Scheme),
    buildEntitySchema(SchemeMatch),
    buildEntitySchema(SkillLink),
    buildEntitySchema(Worker),
    buildEntitySchema(WorkerAvailability),
    buildEntitySchema(WorkerDocument),
    buildEntitySchema(WorkerMessage),
    buildEntitySchema(WorkerUpdate),
    buildEntitySchema(Worksite),
];
