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
import { SchemeMatch } from '@entities/scheme_match.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const UpdateSchemeMatchRequestSchema = z
    .object({
        match_status: z.string(),
        scheme_name: z.string(),
        worker_id: z.number().int().positive(),
    })
    .partial();

export class UpdateSchemeMatchRequestDto extends createZodDto(
    UpdateSchemeMatchRequestSchema,
) {}

export const SchemeMatchIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class SchemeMatchIdParamsDto extends createZodDto(
    SchemeMatchIdParamsSchema,
) {}

@Injectable()
export class UpdateSchemeMatchService {
    async update(id: number, body: UpdateSchemeMatchRequestDto) {
        const record = await SchemeMatch.getByPk(id);
        if (!record) {
            throw new NotFoundException('scheme_match not found');
        }
        const parsed = UpdateSchemeMatchRequestSchema.parse(body);
        await SchemeMatch.updateByPk(id, parsed);
        return await SchemeMatch.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateSchemeMatchController {
    constructor(private readonly service: UpdateSchemeMatchService) {}

    @RequirePermission('scheme_match', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/scheme_match/:id',
        tags: ['scheme_match'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'scheme_match updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'scheme_match not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updateSchemeMatch(
        @Param() params: SchemeMatchIdParamsDto,
        @Body() body: UpdateSchemeMatchRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'scheme_match updated',
        });
    }
}
