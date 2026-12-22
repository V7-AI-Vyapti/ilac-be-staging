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
import { CounsellingChange } from '@entities/counselling_change.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const UpdateCounsellingChangeRequestSchema = z
    .object({
        status: z.string(),
        note: z.string(),
        requested_when: z.string(),
        action: z.string(),
        worker_id: z.number().int().positive(),
    })
    .partial();

export class UpdateCounsellingChangeRequestDto extends createZodDto(
    UpdateCounsellingChangeRequestSchema,
) {}

export const CounsellingChangeIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class CounsellingChangeIdParamsDto extends createZodDto(
    CounsellingChangeIdParamsSchema,
) {}

@Injectable()
export class UpdateCounsellingChangeService {
    async update(id: number, body: UpdateCounsellingChangeRequestDto) {
        const record = await CounsellingChange.getByPk(id);
        if (!record) {
            throw new NotFoundException('counselling_change not found');
        }
        const parsed = UpdateCounsellingChangeRequestSchema.parse(body);
        await CounsellingChange.updateByPk(id, parsed);
        return await CounsellingChange.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateCounsellingChangeController {
    constructor(private readonly service: UpdateCounsellingChangeService) {}

    @RequirePermission('counselling_change', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/counselling_change/:id',
        tags: ['counselling_change'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'counselling_change updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'counselling_change not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updateCounsellingChange(
        @Param() params: CounsellingChangeIdParamsDto,
        @Body() body: UpdateCounsellingChangeRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'counselling_change updated',
        });
    }
}
