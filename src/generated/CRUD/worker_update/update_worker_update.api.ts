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
import { WorkerUpdate } from '@entities/worker_update.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const UpdateWorkerUpdateRequestSchema = z
    .object({
        seen_status: z.string(),
        update_code: z.string(),
        body: z.string(),
        title: z.string(),
        worker_id: z.number().int().positive(),
    })
    .partial();

export class UpdateWorkerUpdateRequestDto extends createZodDto(
    UpdateWorkerUpdateRequestSchema,
) {}

export const WorkerUpdateIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorkerUpdateIdParamsDto extends createZodDto(
    WorkerUpdateIdParamsSchema,
) {}

@Injectable()
export class UpdateWorkerUpdateService {
    async update(id: number, body: UpdateWorkerUpdateRequestDto) {
        const record = await WorkerUpdate.getByPk(id);
        if (!record) {
            throw new NotFoundException('worker_update not found');
        }
        const parsed = UpdateWorkerUpdateRequestSchema.parse(body);
        await WorkerUpdate.updateByPk(id, parsed);
        return await WorkerUpdate.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateWorkerUpdateController {
    constructor(private readonly service: UpdateWorkerUpdateService) {}

    @RequirePermission('worker_update', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/worker_update/:id',
        tags: ['worker_update'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_update updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worker_update not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updateWorkerUpdate(
        @Param() params: WorkerUpdateIdParamsDto,
        @Body() body: UpdateWorkerUpdateRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'worker_update updated',
        });
    }
}
