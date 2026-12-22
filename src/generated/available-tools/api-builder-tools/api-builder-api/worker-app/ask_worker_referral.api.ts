import {
    Body,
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
import { ask_worker_referral } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const AskWorkerReferralQuerySchema = z.object({});

export class AskWorkerReferralQueryDto extends createZodDto(
    AskWorkerReferralQuerySchema,
) {}

export const AskWorkerReferralBodySchema = z.object({
    note: z.string().optional(),
});

export class AskWorkerReferralBodyDto extends createZodDto(
    AskWorkerReferralBodySchema,
) {}

export const AskWorkerReferralParamsSchema = z.object({
    scheme_id: z.string(),
});

export class AskWorkerReferralParamsDto extends createZodDto(
    AskWorkerReferralParamsSchema,
) {}

type RunAskWorkerReferralServiceArgs = {
    path: AskWorkerReferralParamsDto;
    query: AskWorkerReferralQueryDto;
    body: AskWorkerReferralBodyDto;
    currentUser: { id: string; email: string } | null;
};

@Injectable()
export class AskWorkerReferralService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunAskWorkerReferralServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
            ...args.path,
            current_user_id: args.currentUser?.id ?? '',
            current_user_email: args.currentUser?.email ?? '',
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await ask_worker_referral({
                dataSource: this.dataSource,
                current_user_email: requestPayload.current_user_email,
                scheme_id: requestPayload.scheme_id,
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
export class AskWorkerReferralController {
    constructor(private readonly service: AskWorkerReferralService) {}

    @RequirePermission('ask_worker_referral', 'write')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/schemes/:scheme_id',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'Ask Field Staff for a scheme referral',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runAskWorkerReferral(
        @Param() params: AskWorkerReferralParamsDto,
        @Query() query: AskWorkerReferralQueryDto,
        @Body() body: AskWorkerReferralBodyDto,
        @Req() request: { user?: { id: string; email: string } },
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({
            path: params,
            query,
            body,
            currentUser: request.user ?? null,
        });
        return apiSuccess(data, {
            message: 'Ask Field Staff for a scheme referral',
        });
    }
}
