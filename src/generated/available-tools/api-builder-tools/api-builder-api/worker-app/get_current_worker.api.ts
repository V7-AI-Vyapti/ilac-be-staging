import { Controller, Inject, Injectable, Query, Req } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { get_current_worker } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const GetCurrentWorkerQuerySchema = z.object({});

export class GetCurrentWorkerQueryDto extends createZodDto(
    GetCurrentWorkerQuerySchema,
) {}

type RunGetCurrentWorkerServiceArgs = {
    query: GetCurrentWorkerQueryDto;
    currentUser: { id: string; email: string } | null;
};

@Injectable()
export class GetCurrentWorkerService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunGetCurrentWorkerServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            current_user_id: args.currentUser?.id ?? '',
            current_user_email: args.currentUser?.email ?? '',
        };

        // generated tool_details chain
        let payload = await get_current_worker({
            dataSource: this.dataSource,
            current_user_email: requestPayload.current_user_email,
        });
        return payload;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class GetCurrentWorkerController {
    constructor(private readonly service: GetCurrentWorkerService) {}

    @RequirePermission('get_current_worker', 'read')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/me',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Read the signed-in worker profile',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runGetCurrentWorker(
        @Query() query: GetCurrentWorkerQueryDto,
        @Req() request: { user?: { id: string; email: string } },
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({
            query,
            currentUser: request.user ?? null,
        });
        return apiSuccess(data, {
            message: 'Read the signed-in worker profile',
        });
    }
}
