import { Module } from '@nestjs/common';
import { FileIngestToolsModule } from '@available-tools/file-ingest-tools/file-ingest-tools.module';
import { WorkerQueueInfrastructureModule } from '../../workers/worker-queue-infrastructure.module';

/**
 * File-ingest BullMQ processors (codegen):
 * - ImportSchemeMatchesWorker → available-tools/file-ingest-tools/file-ingest-worker/import-scheme-matches-29.worker.ts
 * - ImportPrivacyChoicesWorker → available-tools/file-ingest-tools/file-ingest-worker/import-privacy-choices-28.worker.ts
 * - ImportWorkerUpdatesWorker → available-tools/file-ingest-tools/file-ingest-worker/import-worker-updates-27.worker.ts
 * - ImportWorkerDocumentsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-worker-documents-26.worker.ts
 * - ImportWorkerMessagesWorker → available-tools/file-ingest-tools/file-ingest-worker/import-worker-messages-25.worker.ts
 * - ImportJourneyStepsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-journey-steps-24.worker.ts
 * - ImportJourneysWorker → available-tools/file-ingest-tools/file-ingest-worker/import-journeys-23.worker.ts
 * - ImportAssessmentBatchesWorker → available-tools/file-ingest-tools/file-ingest-worker/import-assessment-batches-22.worker.ts
 * - ImportSkillLinksWorker → available-tools/file-ingest-tools/file-ingest-worker/import-skill-links-21.worker.ts
 * - ImportQualificationsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-qualifications-20.worker.ts
 * - ImportJobMelasWorker → available-tools/file-ingest-tools/file-ingest-worker/import-job-melas-19.worker.ts
 * - ImportEmployerDemandsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-employer-demands-18.worker.ts
 * - ImportWorksitesWorker → available-tools/file-ingest-tools/file-ingest-worker/import-worksites-17.worker.ts
 * - ImportBocwRegisterWorker → available-tools/file-ingest-tools/file-ingest-worker/import-bocw-register-16.worker.ts
 * - ImportDependentsWorker → available-tools/file-ingest-tools/file-ingest-worker/import-dependents-15.worker.ts
 * - ImportWorkersWorker → available-tools/file-ingest-tools/file-ingest-worker/import-workers-14.worker.ts
 * - ImportJobRolesWorker → available-tools/file-ingest-tools/file-ingest-worker/import-job-roles-13.worker.ts
 * - ImportSchemesWorker → available-tools/file-ingest-tools/file-ingest-worker/import-schemes-12.worker.ts
 */

@Module({
    imports: [WorkerQueueInfrastructureModule, FileIngestToolsModule],
    providers: [],
    exports: [FileIngestToolsModule],
})
export class GeneratedFileIngestBackgroundWorkersModule {}
