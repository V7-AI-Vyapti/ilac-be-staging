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
import { ProfileCorrection } from '@entities/profile_correction.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const UpdateProfileCorrectionRequestSchema = z
    .object({
        status: z.string(),
        reason: z.string(),
        field_value: z.string(),
        field_name: z.string(),
        correction_code: z.string(),
        worker_id: z.number().int().positive(),
    })
    .partial();

export class UpdateProfileCorrectionRequestDto extends createZodDto(
    UpdateProfileCorrectionRequestSchema,
) {}

export const ProfileCorrectionIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class ProfileCorrectionIdParamsDto extends createZodDto(
    ProfileCorrectionIdParamsSchema,
) {}

@Injectable()
export class UpdateProfileCorrectionService {
    async update(id: number, body: UpdateProfileCorrectionRequestDto) {
        const record = await ProfileCorrection.getByPk(id);
        if (!record) {
            throw new NotFoundException('profile_correction not found');
        }
        const parsed = UpdateProfileCorrectionRequestSchema.parse(body);
        await ProfileCorrection.updateByPk(id, parsed);
        return await ProfileCorrection.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateProfileCorrectionController {
    constructor(private readonly service: UpdateProfileCorrectionService) {}

    @RequirePermission('profile_correction', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/profile_correction/:id',
        tags: ['profile_correction'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'profile_correction updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'profile_correction not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updateProfileCorrection(
        @Param() params: ProfileCorrectionIdParamsDto,
        @Body() body: UpdateProfileCorrectionRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'profile_correction updated',
        });
    }
}
