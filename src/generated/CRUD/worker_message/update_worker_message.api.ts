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
import { WorkerMessage } from '@entities/worker_message.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const UpdateWorkerMessageRequestSchema = z
    .object({
        read_status: z.string(),
        body: z.string(),
        title: z.string(),
        channel: z.string(),
        message_code: z.string(),
        worker_id: z.number().int().positive(),
    })
    .partial();

export class UpdateWorkerMessageRequestDto extends createZodDto(
    UpdateWorkerMessageRequestSchema,
) {}

export const WorkerMessageIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorkerMessageIdParamsDto extends createZodDto(
    WorkerMessageIdParamsSchema,
) {}

@Injectable()
export class UpdateWorkerMessageService {
    async update(id: number, body: UpdateWorkerMessageRequestDto) {
        const record = await WorkerMessage.getByPk(id);
        if (!record) {
            throw new NotFoundException('worker_message not found');
        }
        const parsed = UpdateWorkerMessageRequestSchema.parse(body);
        await WorkerMessage.updateByPk(id, parsed);
        return await WorkerMessage.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateWorkerMessageController {
    constructor(private readonly service: UpdateWorkerMessageService) {}

    @RequirePermission('worker_message', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/worker_message/:id',
        tags: ['worker_message'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_message updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worker_message not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updateWorkerMessage(
        @Param() params: WorkerMessageIdParamsDto,
        @Body() body: UpdateWorkerMessageRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'worker_message updated',
        });
    }
}
