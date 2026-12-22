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
import { save_worker_counselling_change } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveWorkerCounsellingChangeQuerySchema = z.object({});

export class SaveWorkerCounsellingChangeQueryDto extends createZodDto(
    SaveWorkerCounsellingChangeQuerySchema,
) {}

export const SaveWorkerCounsellingChangeBodySchema = z.object({
    action: z.string(),
    when: z.string().optional(),
    note: z.string().optional(),
});

export class SaveWorkerCounsellingChangeBodyDto extends createZodDto(
    SaveWorkerCounsellingChangeBodySchema,
) {}

type RunSaveWorkerCounsellingChangeServiceArgs = {
    query: SaveWorkerCounsellingChangeQueryDto;
    body: SaveWorkerCounsellingChangeBodyDto;
    currentUser: { id: string; email: string } | null;
};

@Injectable()
export class SaveWorkerCounsellingChangeService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(
        args: RunSaveWorkerCounsellingChangeServiceArgs,
    ): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
            current_user_id: args.currentUser?.id ?? '',
            current_user_email: args.currentUser?.email ?? '',
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await save_worker_counselling_change({
                dataSource: this.dataSource,
                current_user_email: requestPayload.current_user_email,
                action: requestPayload.action,
                when: requestPayload.when,
                note: requestPayload.note,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveWorkerCounsellingChangeController {
    constructor(private readonly service: SaveWorkerCounsellingChangeService) {}

    @RequirePermission('save_worker_counselling_change', 'write')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/counselling',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Request or confirm a counselling change',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveWorkerCounsellingChange(
        @Query() query: SaveWorkerCounsellingChangeQueryDto,
        @Body() body: SaveWorkerCounsellingChangeBodyDto,
        @Req() request: { user?: { id: string; email: string } },
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({
            query,
            body,
            currentUser: request.user ?? null,
        });
        return apiSuccess(data, {
            message: 'Request or confirm a counselling change',
        });
    }
}
