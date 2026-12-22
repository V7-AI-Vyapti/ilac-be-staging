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
import { Worker } from '@entities/worker.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const UpdateWorkerRequestSchema = z
    .object({
        full_name: z.string(),
        phone: z.string(),
        date_of_birth: z.string(),
        gender: z.string(),
        age: z.number().int(),
        state: z.string(),
        district: z.string(),
        training_centre: z.string(),
        address: z.string(),
        location: z.string(),
        trade: z.string(),
        bocw_registration_no: z.string(),
        education: z.string(),
        aadhaar_number: z.string(),
        aadhaar_last4: z.string(),
        father_name: z.string(),
        candidate_photo: z.string(),
        aadhaar_photo: z.string(),
        house_type: z.string(),
        monthly_income: z.string(),
        ration_card: z.string(),
        bank_account: z.string(),
        children_in_school: z.string(),
        health_cover: z.string(),
        migration: z.string(),
        intake_status: z.string(),
        provisional_id: z.string(),
        plan: z.string(),
        plan_otp: z.string(),
        matched_worker_id: z.number().int(),
        duplicate_reason: z.string(),
        aadhaar_ekyc_status: z.string(),
        bocw_verify_status: z.string(),
        bank_check_status: z.string(),
        uan: z.string(),
        enrolment_id: z.string(),
        language: z.string(),
        experience: z.string(),
        preferred_districts: z.string(),
        field_staff_name: z.string(),
        field_staff_mobile: z.string(),
        bank_masked: z.string(),
        rice_card_masked: z.string(),
        registration_approved: z.string(),
        registration_verified: z.string(),
        bocw_state: z.string(),
        consent_checked: z.string(),
        consent_method: z.string(),
        consent_reference: z.string(),
        consent_approved_at: z.string(),
        confirmation_channel: z.string(),
        consent_withdrawn: z.string(),
        referral_tv: z.string(),
        referral_nb: z.string(),
        referral_pick: z.string(),
        offer_status: z.string(),
        scholarship_confirmed: z.string(),
    })
    .partial();

export class UpdateWorkerRequestDto extends createZodDto(
    UpdateWorkerRequestSchema,
) {}

export const WorkerIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorkerIdParamsDto extends createZodDto(WorkerIdParamsSchema) {}

@Injectable()
export class UpdateWorkerService {
    async update(id: number, body: UpdateWorkerRequestDto) {
        const record = await Worker.getByPk(id);
        if (!record) {
            throw new NotFoundException('worker not found');
        }
        const parsed = UpdateWorkerRequestSchema.parse(body);
        await Worker.updateByPk(id, parsed);
        return await Worker.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateWorkerController {
    constructor(private readonly service: UpdateWorkerService) {}

    @RequirePermission('worker', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/worker/:id',
        tags: ['worker'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worker not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updateWorker(
        @Param() params: WorkerIdParamsDto,
        @Body() body: UpdateWorkerRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'worker updated',
        });
    }
}
