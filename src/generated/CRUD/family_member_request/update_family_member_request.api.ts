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
import { FamilyMemberRequest } from '@entities/family_member_request.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const UpdateFamilyMemberRequestRequestSchema = z
    .object({
        status: z.string(),
        note: z.string(),
        relationship: z.string(),
        full_name: z.string(),
        request_code: z.string(),
        worker_id: z.number().int().positive(),
    })
    .partial();

export class UpdateFamilyMemberRequestRequestDto extends createZodDto(
    UpdateFamilyMemberRequestRequestSchema,
) {}

export const FamilyMemberRequestIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class FamilyMemberRequestIdParamsDto extends createZodDto(
    FamilyMemberRequestIdParamsSchema,
) {}

@Injectable()
export class UpdateFamilyMemberRequestService {
    async update(id: number, body: UpdateFamilyMemberRequestRequestDto) {
        const record = await FamilyMemberRequest.getByPk(id);
        if (!record) {
            throw new NotFoundException('family_member_request not found');
        }
        const parsed = UpdateFamilyMemberRequestRequestSchema.parse(body);
        await FamilyMemberRequest.updateByPk(id, parsed);
        return await FamilyMemberRequest.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateFamilyMemberRequestController {
    constructor(private readonly service: UpdateFamilyMemberRequestService) {}

    @RequirePermission('family_member_request', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/family_member_request/:id',
        tags: ['family_member_request'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'family_member_request updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'family_member_request not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updateFamilyMemberRequest(
        @Param() params: FamilyMemberRequestIdParamsDto,
        @Body() body: UpdateFamilyMemberRequestRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'family_member_request updated',
        });
    }
}
