import {
    Body,
    Controller,
    Inject,
    Injectable,
    Query,
    Req,
} from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { save_worker_offer } from '@vyapti/ilac-function-registry';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const SaveWorkerOfferQuerySchema = z.object({});

export class SaveWorkerOfferQueryDto extends createZodDto(
    SaveWorkerOfferQuerySchema,
) {}

export const SaveWorkerOfferBodySchema = z.object({
    action: z.string(),
});

export class SaveWorkerOfferBodyDto extends createZodDto(
    SaveWorkerOfferBodySchema,
) {}

type RunSaveWorkerOfferServiceArgs = {
    query: SaveWorkerOfferQueryDto;
    body: SaveWorkerOfferBodyDto;
    currentUser: { id: string; email: string } | null;
};

@Injectable()
export class SaveWorkerOfferService {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    async execute(args: RunSaveWorkerOfferServiceArgs): Promise<unknown> {
        const requestPayload = {
            ...args.query,
            ...args.body,
            current_user_id: args.currentUser?.id ?? '',
            current_user_email: args.currentUser?.email ?? '',
        };

        return await this.dataSource.transaction(async () => {
            // generated tool_details chain
            let payload = await save_worker_offer({
                dataSource: this.dataSource,
                current_user_email: requestPayload.current_user_email,
                action: requestPayload.action,
            });
            return payload;
        });
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class SaveWorkerOfferController {
    constructor(private readonly service: SaveWorkerOfferService) {}

    @RequirePermission('save_worker_offer', 'write')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/offers',
        tags: ['Api Builder'],
        responses: {
            [HTTP_STATUS_CODES.OK]:
                'Accept, decline, or book training on an offer',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async runSaveWorkerOffer(
        @Query() query: SaveWorkerOfferQueryDto,
        @Body() body: SaveWorkerOfferBodyDto,
        @Req() request: { user?: { id: string; email: string } },
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.execute({
            query,
            body,
            currentUser: request.user ?? null,
        });
        return apiSuccess(data, {
            message: 'Accept, decline, or book training on an offer',
        });
    }
}
