import { Controller, Inject, Injectable, Query, Req } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { list_worker_grievances } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ListWorkerGrievancesQuerySchema = z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
});

export class ListWorkerGrievancesQueryDto extends createZodDto(
    ListWorkerGrievancesQuerySchema,
) {}

type RunListWorkerGrievancesServiceArgs = {
    query: ListWorkerGrievancesQueryDto;
    currentUser: { id: string; email: string } | null;
};

@Injectable()
export class ListWorkerGrievancesService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunListWorkerGrievancesServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            current_user_id: args.currentUser?.id ?? '',
            current_user_email: args.currentUser?.email ?? '',
        };

        // generated tool_details chain
        let payload = await list_worker_grievances({
            dataSource: this.dataSource,
            current_user_email: requestPayload.current_user_email,
            page: requestPayload.page,
            limit: requestPayload.limit,
        });
        return payload;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListWorkerGrievancesController {
    constructor(private readonly service: ListWorkerGrievancesService) {}

    @RequirePermission('list_worker_grievances', 'read')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/grievances',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'List worker grievances',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runListWorkerGrievances(
        @Query() query: ListWorkerGrievancesQueryDto,
        @Req() request: { user?: { id: string; email: string } },
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({
            query,
            currentUser: request.user ?? null,
        });
        return apiSuccess(data, {
            message: 'List worker grievances',
        });
    }
}
