import {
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

export const SchemeMatchIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class SchemeMatchIdParamsDto extends createZodDto(
    SchemeMatchIdParamsSchema,
) {}

@Injectable()
export class ViewSchemeMatchService {
    async getById(id: number) {
        const record = await SchemeMatch.getByPk(id);
        if (!record) {
            throw new NotFoundException('scheme_match not found');
        }
        return record;
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ViewSchemeMatchController {
    constructor(private readonly service: ViewSchemeMatchService) {}

    @RequirePermission('scheme_match', 'view')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/scheme_match/:id',
        tags: ['scheme_match'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'scheme_match fetched',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'scheme_match not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async getSchemeMatch(
        @Param() params: SchemeMatchIdParamsDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.getById(params.id);
        return apiSuccess(data, {
            message: 'scheme_match fetched',
        });
    }
}
