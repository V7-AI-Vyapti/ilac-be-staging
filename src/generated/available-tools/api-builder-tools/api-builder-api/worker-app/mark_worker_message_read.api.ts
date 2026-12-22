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
import { mark_worker_message_read } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const MarkWorkerMessageReadQuerySchema = z.object({});

export class MarkWorkerMessageReadQueryDto extends createZodDto(
    MarkWorkerMessageReadQuerySchema,
) {}

export const MarkWorkerMessageReadParamsSchema = z.object({
    message_id: z.string(),
});

export class MarkWorkerMessageReadParamsDto extends createZodDto(
    MarkWorkerMessageReadParamsSchema,
) {}

type RunMarkWorkerMessageReadServiceArgs = {
    path: MarkWorkerMessageReadParamsDto;
    query: MarkWorkerMessageReadQueryDto;
    currentUser: { id: string; email: string } | null;
};

@Injectable()
export class MarkWorkerMessageReadService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunMarkWorkerMessageReadServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.path,
            current_user_id: args.currentUser?.id ?? '',
            current_user_email: args.currentUser?.email ?? '',
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await mark_worker_message_read({
                dataSource: this.dataSource,
                current_user_email: requestPayload.current_user_email,
                message_id: requestPayload.message_id,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class MarkWorkerMessageReadController {
    constructor(private readonly service: MarkWorkerMessageReadService) {}

    @RequirePermission('mark_worker_message_read', 'write')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/messages/:message_id',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Mark one worker message read',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runMarkWorkerMessageRead(
        @Param() params: MarkWorkerMessageReadParamsDto,
        @Query() query: MarkWorkerMessageReadQueryDto,
        @Req() request: { user?: { id: string; email: string } },
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({
            path: params,
            query,
            currentUser: request.user ?? null,
        });
        return apiSuccess(data, {
            message: 'Mark one worker message read',
        });
    }
}
