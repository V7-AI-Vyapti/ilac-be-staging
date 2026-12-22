import {
    Body,
    Controller,
    Injectable,
    NotFoundException,
    Param,
} from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { ReferralAsk } from '@entities/referral_ask.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const UpdateReferralAskRequestSchema = z
    .object({
        status: z.string(),
        note: z.string(),
        ask_code: z.string(),
        scheme_name: z.string(),
        scheme_id: z.number().int(),
        worker_id: z.number().int().positive(),
    })
    .partial();

export class UpdateReferralAskRequestDto extends createZodDto(
    UpdateReferralAskRequestSchema,
) {}

export const ReferralAskIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class ReferralAskIdParamsDto extends createZodDto(
    ReferralAskIdParamsSchema,
) {}

@Injectable()
export class UpdateReferralAskService {
    async update(id: number, body: UpdateReferralAskRequestDto) {
        const record = await ReferralAsk.getByPk(id);
        if (!record) {
            throw new NotFoundException('referral_ask not found');
        }
        const parsed = UpdateReferralAskRequestSchema.parse(body);
        await ReferralAsk.updateByPk(id, parsed);
        return await ReferralAsk.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateReferralAskController {
    constructor(private readonly service: UpdateReferralAskService) {}

    @RequirePermission('referral_ask', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/referral_ask/:id',
        tags: ['referral_ask'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'referral_ask updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'referral_ask not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updateReferralAsk(
        @Param() params: ReferralAskIdParamsDto,
        @Body() body: UpdateReferralAskRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'referral_ask updated',
        });
    }
}
