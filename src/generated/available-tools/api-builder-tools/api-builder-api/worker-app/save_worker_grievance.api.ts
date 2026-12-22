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
import { save_worker_grievance } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveWorkerGrievanceQuerySchema = z.object({});

export class SaveWorkerGrievanceQueryDto extends createZodDto(
    SaveWorkerGrievanceQuerySchema,
) {}

export const SaveWorkerGrievanceBodySchema = z.object({
    category: z.string(),
    detail: z.string(),
});

export class SaveWorkerGrievanceBodyDto extends createZodDto(
    SaveWorkerGrievanceBodySchema,
) {}

type RunSaveWorkerGrievanceServiceArgs = {
    query: SaveWorkerGrievanceQueryDto;
    body: SaveWorkerGrievanceBodyDto;
    currentUser: { id: string; email: string } | null;
};

@Injectable()
export class SaveWorkerGrievanceService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSaveWorkerGrievanceServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
            current_user_id: args.currentUser?.id ?? '',
            current_user_email: args.currentUser?.email ?? '',
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await save_worker_grievance({
                dataSource: this.dataSource,
                current_user_email: requestPayload.current_user_email,
                category: requestPayload.category,
                detail: requestPayload.detail,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveWorkerGrievanceController {
    constructor(private readonly service: SaveWorkerGrievanceService) {}

    @RequirePermission('save_worker_grievance', 'write')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/grievances',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Submit a grievance',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveWorkerGrievance(
        @Query() query: SaveWorkerGrievanceQueryDto,
        @Body() body: SaveWorkerGrievanceBodyDto,
        @Req() request: { user?: { id: string; email: string } },
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({
            query,
            body,
            currentUser: request.user ?? null,
        });
        return apiSuccess(data, {
            message: 'Submit a grievance',
        });
    }
}
