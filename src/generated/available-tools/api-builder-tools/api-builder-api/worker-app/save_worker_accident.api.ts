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
import { save_worker_accident } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveWorkerAccidentQuerySchema = z.object({});

export class SaveWorkerAccidentQueryDto extends createZodDto(
    SaveWorkerAccidentQuerySchema,
) {}

export const SaveWorkerAccidentBodySchema = z.object({
    detail: z.string(),
    place: z.string().optional(),
});

export class SaveWorkerAccidentBodyDto extends createZodDto(
    SaveWorkerAccidentBodySchema,
) {}

type RunSaveWorkerAccidentServiceArgs = {
    query: SaveWorkerAccidentQueryDto;
    body: SaveWorkerAccidentBodyDto;
    currentUser: { id: string; email: string } | null;
};

@Injectable()
export class SaveWorkerAccidentService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSaveWorkerAccidentServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
            current_user_id: args.currentUser?.id ?? '',
            current_user_email: args.currentUser?.email ?? '',
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await save_worker_accident({
                dataSource: this.dataSource,
                current_user_email: requestPayload.current_user_email,
                detail: requestPayload.detail,
                place: requestPayload.place,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveWorkerAccidentController {
    constructor(private readonly service: SaveWorkerAccidentService) {}

    @RequirePermission('save_worker_accident', 'write')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/accidents',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Report a work accident',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveWorkerAccident(
        @Query() query: SaveWorkerAccidentQueryDto,
        @Body() body: SaveWorkerAccidentBodyDto,
        @Req() request: { user?: { id: string; email: string } },
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({
            query,
            body,
            currentUser: request.user ?? null,
        });
        return apiSuccess(data, {
            message: 'Report a work accident',
        });
    }
}
