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
import { register_worker_job_mela } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const RegisterWorkerJobMelaQuerySchema = z.object({});

export class RegisterWorkerJobMelaQueryDto extends createZodDto(
    RegisterWorkerJobMelaQuerySchema,
) {}

export const RegisterWorkerJobMelaBodySchema = z.object({
    preferred_employers: z.string().optional(),
});

export class RegisterWorkerJobMelaBodyDto extends createZodDto(
    RegisterWorkerJobMelaBodySchema,
) {}

type RunRegisterWorkerJobMelaServiceArgs = {
    query: RegisterWorkerJobMelaQueryDto;
    body: RegisterWorkerJobMelaBodyDto;
    currentUser: { id: string; email: string } | null;
};

@Injectable()
export class RegisterWorkerJobMelaService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunRegisterWorkerJobMelaServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
            current_user_id: args.currentUser?.id ?? '',
            current_user_email: args.currentUser?.email ?? '',
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await register_worker_job_mela({
                dataSource: this.dataSource,
                current_user_email: requestPayload.current_user_email,
                preferred_employers: requestPayload.preferred_employers,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class RegisterWorkerJobMelaController {
    constructor(private readonly service: RegisterWorkerJobMelaService) {}

    @RequirePermission('register_worker_job_mela', 'write')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/job-mela',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Register the worker at the job mela',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runRegisterWorkerJobMela(
        @Query() query: RegisterWorkerJobMelaQueryDto,
        @Body() body: RegisterWorkerJobMelaBodyDto,
        @Req() request: { user?: { id: string; email: string } },
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({
            query,
            body,
            currentUser: request.user ?? null,
        });
        return apiSuccess(data, {
            message: 'Register the worker at the job mela',
        });
    }
}
