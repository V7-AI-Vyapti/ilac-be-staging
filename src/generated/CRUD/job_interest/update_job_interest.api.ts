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
import { JobInterest } from '@entities/job_interest.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const UpdateJobInterestRequestSchema = z
    .object({
        status: z.string(),
        demand_code: z.string(),
        employer_demand_id: z.number().int().positive(),
        worker_id: z.number().int().positive(),
    })
    .partial();

export class UpdateJobInterestRequestDto extends createZodDto(
    UpdateJobInterestRequestSchema,
) {}

export const JobInterestIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class JobInterestIdParamsDto extends createZodDto(
    JobInterestIdParamsSchema,
) {}

@Injectable()
export class UpdateJobInterestService {
    async update(id: number, body: UpdateJobInterestRequestDto) {
        const record = await JobInterest.getByPk(id);
        if (!record) {
            throw new NotFoundException('job_interest not found');
        }
        const parsed = UpdateJobInterestRequestSchema.parse(body);
        await JobInterest.updateByPk(id, parsed);
        return await JobInterest.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateJobInterestController {
    constructor(private readonly service: UpdateJobInterestService) {}

    @RequirePermission('job_interest', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/job_interest/:id',
        tags: ['job_interest'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'job_interest updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'job_interest not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updateJobInterest(
        @Param() params: JobInterestIdParamsDto,
        @Body() body: UpdateJobInterestRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'job_interest updated',
        });
    }
}
