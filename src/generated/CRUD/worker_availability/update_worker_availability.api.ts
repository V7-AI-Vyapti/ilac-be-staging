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
import { WorkerAvailability } from '@entities/worker_availability.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const UpdateWorkerAvailabilityRequestSchema = z
    .object({
        mode: z.string(),
        slots: z.string(),
        days: z.string(),
        worker_id: z.number().int().positive(),
    })
    .partial();

export class UpdateWorkerAvailabilityRequestDto extends createZodDto(
    UpdateWorkerAvailabilityRequestSchema,
) {}

export const WorkerAvailabilityIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorkerAvailabilityIdParamsDto extends createZodDto(
    WorkerAvailabilityIdParamsSchema,
) {}

@Injectable()
export class UpdateWorkerAvailabilityService {
    async update(id: number, body: UpdateWorkerAvailabilityRequestDto) {
        const record = await WorkerAvailability.getByPk(id);
        if (!record) {
            throw new NotFoundException('worker_availability not found');
        }
        const parsed = UpdateWorkerAvailabilityRequestSchema.parse(body);
        await WorkerAvailability.updateByPk(id, parsed);
        return await WorkerAvailability.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateWorkerAvailabilityController {
    constructor(private readonly service: UpdateWorkerAvailabilityService) {}

    @RequirePermission('worker_availability', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/worker_availability/:id',
        tags: ['worker_availability'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_availability updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worker_availability not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updateWorkerAvailability(
        @Param() params: WorkerAvailabilityIdParamsDto,
        @Body() body: UpdateWorkerAvailabilityRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'worker_availability updated',
        });
    }
}
