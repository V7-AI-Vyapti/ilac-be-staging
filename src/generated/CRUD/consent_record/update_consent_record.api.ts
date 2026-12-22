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
import { ConsentRecord } from '@entities/consent_record.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const UpdateConsentRecordRequestSchema = z
    .object({
        status: z.string(),
        channel: z.string(),
        approved_at: z.string(),
        reference: z.string(),
        consent_type: z.string(),
        worker_id: z.number().int().positive(),
    })
    .partial();

export class UpdateConsentRecordRequestDto extends createZodDto(
    UpdateConsentRecordRequestSchema,
) {}

export const ConsentRecordIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class ConsentRecordIdParamsDto extends createZodDto(
    ConsentRecordIdParamsSchema,
) {}

@Injectable()
export class UpdateConsentRecordService {
    async update(id: number, body: UpdateConsentRecordRequestDto) {
        const record = await ConsentRecord.getByPk(id);
        if (!record) {
            throw new NotFoundException('consent_record not found');
        }
        const parsed = UpdateConsentRecordRequestSchema.parse(body);
        await ConsentRecord.updateByPk(id, parsed);
        return await ConsentRecord.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateConsentRecordController {
    constructor(private readonly service: UpdateConsentRecordService) {}

    @RequirePermission('consent_record', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/consent_record/:id',
        tags: ['consent_record'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'consent_record updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'consent_record not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updateConsentRecord(
        @Param() params: ConsentRecordIdParamsDto,
        @Body() body: UpdateConsentRecordRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'consent_record updated',
        });
    }
}
