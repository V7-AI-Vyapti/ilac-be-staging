import {
    Body,
    Controller,
    Inject,
    Injectable,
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
import { save_worker_correction } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveWorkerCorrectionQuerySchema = z.object({});

export class SaveWorkerCorrectionQueryDto extends createZodDto(
    SaveWorkerCorrectionQuerySchema,
) {}

export const SaveWorkerCorrectionBodySchema = z.object({
    field: z.string(),
    value: z.string(),
    reason: z.string().optional(),
});

export class SaveWorkerCorrectionBodyDto extends createZodDto(
    SaveWorkerCorrectionBodySchema,
) {}

type RunSaveWorkerCorrectionServiceArgs = {
    query: SaveWorkerCorrectionQueryDto;
    body: SaveWorkerCorrectionBodyDto;
    currentUser: { id: string; email: string } | null;
};

@Injectable()
export class SaveWorkerCorrectionService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSaveWorkerCorrectionServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
            current_user_id: args.currentUser?.id ?? '',
            current_user_email: args.currentUser?.email ?? '',
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await save_worker_correction({
                dataSource: this.dataSource,
                current_user_email: requestPayload.current_user_email,
                field: requestPayload.field,
                value: requestPayload.value,
                reason: requestPayload.reason,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveWorkerCorrectionController {
    constructor(private readonly service: SaveWorkerCorrectionService) {}

    @RequirePermission('save_worker_correction', 'write')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/profile/corrections',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Submit a profile correction',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveWorkerCorrection(
        @Query() query: SaveWorkerCorrectionQueryDto,
        @Body() body: SaveWorkerCorrectionBodyDto,
        @Req() request: { user?: { id: string; email: string } },
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({
            query,
            body,
            currentUser: request.user ?? null,
        });
        return apiSuccess(data, {
            message: 'Submit a profile correction',
        });
    }
}
