import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { fileIngestApiControllers } from '@available-tools/file-ingest-tools/file-ingest-api';
import {
    ImportSchemeMatchesWorker,
    IMPORT_SCHEME_MATCHES_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-scheme-matches-29.worker';
import {
    ImportPrivacyChoicesWorker,
    IMPORT_PRIVACY_CHOICES_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-privacy-choices-28.worker';
import {
    ImportWorkerUpdatesWorker,
    IMPORT_WORKER_UPDATES_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-worker-updates-27.worker';
import {
    ImportWorkerDocumentsWorker,
    IMPORT_WORKER_DOCUMENTS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-worker-documents-26.worker';
import {
    ImportWorkerMessagesWorker,
    IMPORT_WORKER_MESSAGES_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-worker-messages-25.worker';
import {
    ImportJourneyStepsWorker,
    IMPORT_JOURNEY_STEPS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-journey-steps-24.worker';
import {
    ImportJourneysWorker,
    IMPORT_JOURNEYS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-journeys-23.worker';
import {
    ImportAssessmentBatchesWorker,
    IMPORT_ASSESSMENT_BATCHES_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-assessment-batches-22.worker';
import {
    ImportSkillLinksWorker,
    IMPORT_SKILL_LINKS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-skill-links-21.worker';
import {
    ImportQualificationsWorker,
    IMPORT_QUALIFICATIONS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-qualifications-20.worker';
import {
    ImportJobMelasWorker,
    IMPORT_JOB_MELAS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-job-melas-19.worker';
import {
    ImportEmployerDemandsWorker,
    IMPORT_EMPLOYER_DEMANDS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-employer-demands-18.worker';
import {
    ImportWorksitesWorker,
    IMPORT_WORKSITES_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-worksites-17.worker';
import {
    ImportBocwRegisterWorker,
    IMPORT_BOCW_REGISTER_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-bocw-register-16.worker';
import {
    ImportDependentsWorker,
    IMPORT_DEPENDENTS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-dependents-15.worker';
import {
    ImportWorkersWorker,
    IMPORT_WORKERS_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-workers-14.worker';
import {
    ImportJobRolesWorker,
    IMPORT_JOB_ROLES_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-job-roles-13.worker';
import {
    ImportSchemesWorker,
    IMPORT_SCHEMES_QUEUE,
} from '@available-tools/file-ingest-tools/file-ingest-worker/import-schemes-12.worker';

@Module({
    imports: [
        BullModule.forRoot({
            connection: {
                host: process.env.QUEUE_REDIS_HOST ?? '127.0.0.1',
                port: Number.parseInt(
                    process.env.QUEUE_REDIS_PORT ?? '6379',
                    10,
                ),
                username: process.env.QUEUE_REDIS_USERNAME || undefined,
                password: process.env.QUEUE_REDIS_PASSWORD || undefined,
                db: Number.parseInt(process.env.QUEUE_REDIS_DB ?? '0', 10),
                maxRetriesPerRequest: null,
            },
        }),
        BullModule.registerQueue({ name: IMPORT_SCHEME_MATCHES_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_PRIVACY_CHOICES_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_WORKER_UPDATES_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_WORKER_DOCUMENTS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_WORKER_MESSAGES_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_JOURNEY_STEPS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_JOURNEYS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_ASSESSMENT_BATCHES_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_SKILL_LINKS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_QUALIFICATIONS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_JOB_MELAS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_EMPLOYER_DEMANDS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_WORKSITES_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_BOCW_REGISTER_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_DEPENDENTS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_WORKERS_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_JOB_ROLES_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_SCHEMES_QUEUE }),
    ],
    controllers: [...fileIngestApiControllers],
    providers: [
        ImportSchemeMatchesWorker,
        ImportPrivacyChoicesWorker,
        ImportWorkerUpdatesWorker,
        ImportWorkerDocumentsWorker,
        ImportWorkerMessagesWorker,
        ImportJourneyStepsWorker,
        ImportJourneysWorker,
        ImportAssessmentBatchesWorker,
        ImportSkillLinksWorker,
        ImportQualificationsWorker,
        ImportJobMelasWorker,
        ImportEmployerDemandsWorker,
        ImportWorksitesWorker,
        ImportBocwRegisterWorker,
        ImportDependentsWorker,
        ImportWorkersWorker,
        ImportJobRolesWorker,
        ImportSchemesWorker,
    ],
    exports: [],
})
export class FileIngestToolsModule {}
