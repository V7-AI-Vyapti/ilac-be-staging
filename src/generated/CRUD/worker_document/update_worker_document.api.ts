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
import { WorkerDocument } from '@entities/worker_document.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const UpdateWorkerDocumentRequestSchema = z
    .object({
        status: z.string(),
        body: z.string(),
        file_name: z.string(),
        title: z.string(),
        document_code: z.string(),
        worker_id: z.number().int().positive(),
    })
    .partial();

export class UpdateWorkerDocumentRequestDto extends createZodDto(
    UpdateWorkerDocumentRequestSchema,
) {}

export const WorkerDocumentIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorkerDocumentIdParamsDto extends createZodDto(
    WorkerDocumentIdParamsSchema,
) {}

@Injectable()
export class UpdateWorkerDocumentService {
    async update(id: number, body: UpdateWorkerDocumentRequestDto) {
        const record = await WorkerDocument.getByPk(id);
        if (!record) {
            throw new NotFoundException('worker_document not found');
        }
        const parsed = UpdateWorkerDocumentRequestSchema.parse(body);
        await WorkerDocument.updateByPk(id, parsed);
        return await WorkerDocument.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateWorkerDocumentController {
    constructor(private readonly service: UpdateWorkerDocumentService) {}

    @RequirePermission('worker_document', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/worker_document/:id',
        tags: ['worker_document'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_document updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worker_document not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updateWorkerDocument(
        @Param() params: WorkerDocumentIdParamsDto,
        @Body() body: UpdateWorkerDocumentRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'worker_document updated',
        });
    }
}
