import {
    Controller,
    Inject,
    Injectable,
    Param,
    Query,
    Req,
} from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_worker_job_interest } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveWorkerJobInterestQuerySchema = z.object({});

export class SaveWorkerJobInterestQueryDto extends createZodDto(
    SaveWorkerJobInterestQuerySchema,
) {}

export const SaveWorkerJobInterestParamsSchema = z.object({
    job_id: z.string(),
});

export class SaveWorkerJobInterestParamsDto extends createZodDto(
    SaveWorkerJobInterestParamsSchema,
) {}

type RunSaveWorkerJobInterestServiceArgs = {
    path: SaveWorkerJobInterestParamsDto;
    query: SaveWorkerJobInterestQueryDto;
    currentUser: { id: string; email: string } | null;
};

@Injectable()
export class SaveWorkerJobInterestService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSaveWorkerJobInterestServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.path,
            current_user_id: args.currentUser?.id ?? '',
            current_user_email: args.currentUser?.email ?? '',
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await save_worker_job_interest({
                dataSource: this.dataSource,
                current_user_email: requestPayload.current_user_email,
                job_id: requestPayload.job_id,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveWorkerJobInterestController {
    constructor(private readonly service: SaveWorkerJobInterestService) {}

    @RequirePermission('save_worker_job_interest', 'write')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/jobs/:job_id',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Mark interest in a job',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveWorkerJobInterest(
        @Param() params: SaveWorkerJobInterestParamsDto,
        @Query() query: SaveWorkerJobInterestQueryDto,
        @Req() request: { user?: { id: string; email: string } },
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({
            path: params,
            query,
            currentUser: request.user ?? null,
        });
        return apiSuccess(data, {
            message: 'Mark interest in a job',
        });
    }
}
