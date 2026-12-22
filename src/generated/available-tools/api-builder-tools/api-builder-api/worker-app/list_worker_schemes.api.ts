import { Controller, Inject, Injectable, Query, Req } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { list_worker_schemes } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const ListWorkerSchemesQuerySchema = z.object({
    owner: z.string().optional(),
    q: z.string().optional(),
    mine: z.string().optional(),
    page: z.string().optional(),
    limit: z.string().optional(),
});

export class ListWorkerSchemesQueryDto extends createZodDto(
    ListWorkerSchemesQuerySchema,
) {}

type RunListWorkerSchemesServiceArgs = {
    query: ListWorkerSchemesQueryDto;
    currentUser: { id: string; email: string } | null;
};

@Injectable()
export class ListWorkerSchemesService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunListWorkerSchemesServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            current_user_id: args.currentUser?.id ?? '',
            current_user_email: args.currentUser?.email ?? '',
        };

        // generated tool_details chain
        let payload = await list_worker_schemes({
            dataSource: this.dataSource,
            current_user_email: requestPayload.current_user_email,
            owner: requestPayload.owner,
            q: requestPayload.q,
            mine: requestPayload.mine,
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
export class ListWorkerSchemesController {
    constructor(private readonly service: ListWorkerSchemesService) {}

    @RequirePermission('list_worker_schemes', 'read')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/schemes',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'List schemes for the worker household',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runListWorkerSchemes(
        @Query() query: ListWorkerSchemesQueryDto,
        @Req() request: { user?: { id: string; email: string } },
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({
            query,
            currentUser: request.user ?? null,
        });
        return apiSuccess(data, {
            message: 'List schemes for the worker household',
        });
    }
}
