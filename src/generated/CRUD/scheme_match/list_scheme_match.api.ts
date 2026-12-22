import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { SchemeMatch } from '@entities/scheme_match.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ILike } from 'typeorm';
import {
    buildAllowedOrder,
    normalizeSearch,
    resolvePagination,
} from '@vulcan/shared/utils/list-query';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const ListSchemeMatchQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['scheme_match_id', 'match_status'])
        .default('scheme_match_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
    worker_id: z.coerce.number().int().positive().optional(),
});

export class ListSchemeMatchQueryDto extends createZodDto(
    ListSchemeMatchQuerySchema,
) {}

const LIST_SCHEME_MATCH_SORT_COLUMNS = {
    scheme_match_id: 'scheme_match_id',
    match_status: 'match_status',
} as const;

@Injectable()
export class ListSchemeMatchService {
    async list(query: ListSchemeMatchQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {};
        if (search) {
            where.match_status = ILike(`%${search}%`);
        }
        if (query.worker_id != null) {
            where.worker_id = query.worker_id;
        }
        const order = buildAllowedOrder({
            columns: LIST_SCHEME_MATCH_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'scheme_match_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            SchemeMatch.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            SchemeMatch.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListSchemeMatchController {
    constructor(private readonly service: ListSchemeMatchService) {}

    @RequirePermission('scheme_match', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/scheme_match',
        tags: ['scheme_match'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'scheme_match list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listSchemeMatch(
        @Query() query: ListSchemeMatchQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'scheme_match list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
