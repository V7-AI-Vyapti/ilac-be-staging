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
import { save_worker_consent } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveWorkerConsentQuerySchema = z.object({});

export class SaveWorkerConsentQueryDto extends createZodDto(
    SaveWorkerConsentQuerySchema,
) {}

export const SaveWorkerConsentBodySchema = z.object({
    step: z.string(),
    consent: z.string().optional(),
    method: z.string().optional(),
    otp: z.string().optional(),
    type: z.string().optional(),
    refpick: z.string().optional(),
});

export class SaveWorkerConsentBodyDto extends createZodDto(
    SaveWorkerConsentBodySchema,
) {}

type RunSaveWorkerConsentServiceArgs = {
    query: SaveWorkerConsentQueryDto;
    body: SaveWorkerConsentBodyDto;
    currentUser: { id: string; email: string } | null;
};

@Injectable()
export class SaveWorkerConsentService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSaveWorkerConsentServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
            current_user_id: args.currentUser?.id ?? '',
            current_user_email: args.currentUser?.email ?? '',
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await save_worker_consent({
                dataSource: this.dataSource,
                current_user_email: requestPayload.current_user_email,
                step: requestPayload.step,
                consent: requestPayload.consent,
                method: requestPayload.method,
                otp: requestPayload.otp,
                type: requestPayload.type,
                refpick: requestPayload.refpick,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveWorkerConsentController {
    constructor(private readonly service: SaveWorkerConsentService) {}

    @RequirePermission('save_worker_consent', 'write')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/consent/approve',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Save a consent step or OTP approval',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveWorkerConsent(
        @Query() query: SaveWorkerConsentQueryDto,
        @Body() body: SaveWorkerConsentBodyDto,
        @Req() request: { user?: { id: string; email: string } },
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({
            query,
            body,
            currentUser: request.user ?? null,
        });
        return apiSuccess(data, {
            message: 'Save a consent step or OTP approval',
        });
    }
}
