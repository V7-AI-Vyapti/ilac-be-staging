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
import { Grievance } from '@entities/grievance.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const UpdateGrievanceRequestSchema = z
    .object({
        status: z.string(),
        detail: z.string(),
        category: z.string(),
        grievance_code: z.string(),
        worker_id: z.number().int().positive(),
    })
    .partial();

export class UpdateGrievanceRequestDto extends createZodDto(
    UpdateGrievanceRequestSchema,
) {}

export const GrievanceIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class GrievanceIdParamsDto extends createZodDto(
    GrievanceIdParamsSchema,
) {}

@Injectable()
export class UpdateGrievanceService {
    async update(id: number, body: UpdateGrievanceRequestDto) {
        const record = await Grievance.getByPk(id);
        if (!record) {
            throw new NotFoundException('grievance not found');
        }
        const parsed = UpdateGrievanceRequestSchema.parse(body);
        await Grievance.updateByPk(id, parsed);
        return await Grievance.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateGrievanceController {
    constructor(private readonly service: UpdateGrievanceService) {}

    @RequirePermission('grievance', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/grievance/:id',
        tags: ['grievance'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'grievance updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'grievance not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updateGrievance(
        @Param() params: GrievanceIdParamsDto,
        @Body() body: UpdateGrievanceRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'grievance updated',
        });
    }
}
