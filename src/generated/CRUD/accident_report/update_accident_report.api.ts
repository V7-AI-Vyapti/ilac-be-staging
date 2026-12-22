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
import { AccidentReport } from '@entities/accident_report.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const UpdateAccidentReportRequestSchema = z
    .object({
        status: z.string(),
        place: z.string(),
        detail: z.string(),
        accident_code: z.string(),
        worker_id: z.number().int().positive(),
    })
    .partial();

export class UpdateAccidentReportRequestDto extends createZodDto(
    UpdateAccidentReportRequestSchema,
) {}

export const AccidentReportIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class AccidentReportIdParamsDto extends createZodDto(
    AccidentReportIdParamsSchema,
) {}

@Injectable()
export class UpdateAccidentReportService {
    async update(id: number, body: UpdateAccidentReportRequestDto) {
        const record = await AccidentReport.getByPk(id);
        if (!record) {
            throw new NotFoundException('accident_report not found');
        }
        const parsed = UpdateAccidentReportRequestSchema.parse(body);
        await AccidentReport.updateByPk(id, parsed);
        return await AccidentReport.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateAccidentReportController {
    constructor(private readonly service: UpdateAccidentReportService) {}

    @RequirePermission('accident_report', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/accident_report/:id',
        tags: ['accident_report'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'accident_report updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'accident_report not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updateAccidentReport(
        @Param() params: AccidentReportIdParamsDto,
        @Body() body: UpdateAccidentReportRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'accident_report updated',
        });
    }
}
