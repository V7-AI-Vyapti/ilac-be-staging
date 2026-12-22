import { Controller, Inject, Injectable, Query, Req } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { mark_worker_updates_seen } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const MarkWorkerUpdatesSeenQuerySchema = z.object({});

export class MarkWorkerUpdatesSeenQueryDto extends createZodDto(
    MarkWorkerUpdatesSeenQuerySchema,
) {}

type RunMarkWorkerUpdatesSeenServiceArgs = {
    query: MarkWorkerUpdatesSeenQueryDto;
    currentUser: { id: string; email: string } | null;
};

@Injectable()
export class MarkWorkerUpdatesSeenService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunMarkWorkerUpdatesSeenServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            current_user_id: args.currentUser?.id ?? '',
            current_user_email: args.currentUser?.email ?? '',
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await mark_worker_updates_seen({
                dataSource: this.dataSource,
                current_user_email: requestPayload.current_user_email,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class MarkWorkerUpdatesSeenController {
    constructor(private readonly service: MarkWorkerUpdatesSeenService) {}

    @RequirePermission('mark_worker_updates_seen', 'write')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/updates',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Mark worker updates as seen',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runMarkWorkerUpdatesSeen(
        @Query() query: MarkWorkerUpdatesSeenQueryDto,
        @Req() request: { user?: { id: string; email: string } },
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({
            query,
            currentUser: request.user ?? null,
        });
        return apiSuccess(data, {
            message: 'Mark worker updates as seen',
        });
    }
}
