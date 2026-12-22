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
import { PrivacyChoice } from '@entities/privacy_choice.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const UpdatePrivacyChoiceRequestSchema = z
    .object({
        share: z.string(),
        wa: z.string(),
        sms: z.string(),
        worker_id: z.number().int().positive(),
    })
    .partial();

export class UpdatePrivacyChoiceRequestDto extends createZodDto(
    UpdatePrivacyChoiceRequestSchema,
) {}

export const PrivacyChoiceIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class PrivacyChoiceIdParamsDto extends createZodDto(
    PrivacyChoiceIdParamsSchema,
) {}

@Injectable()
export class UpdatePrivacyChoiceService {
    async update(id: number, body: UpdatePrivacyChoiceRequestDto) {
        const record = await PrivacyChoice.getByPk(id);
        if (!record) {
            throw new NotFoundException('privacy_choice not found');
        }
        const parsed = UpdatePrivacyChoiceRequestSchema.parse(body);
        await PrivacyChoice.updateByPk(id, parsed);
        return await PrivacyChoice.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdatePrivacyChoiceController {
    constructor(private readonly service: UpdatePrivacyChoiceService) {}

    @RequirePermission('privacy_choice', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/privacy_choice/:id',
        tags: ['privacy_choice'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'privacy_choice updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'privacy_choice not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updatePrivacyChoice(
        @Param() params: PrivacyChoiceIdParamsDto,
        @Body() body: UpdatePrivacyChoiceRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'privacy_choice updated',
        });
    }
}
