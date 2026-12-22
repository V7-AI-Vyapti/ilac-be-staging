import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const SendOtpRequestSchema = z.object({
    mobile: z.string().trim().min(1),
});

const VerifyOtpRequestSchema = z.object({
    mobile: z.string().trim().min(1),
    otp: z.string().trim().min(1),
});

class SendOtpRequestDto extends createZodDto(SendOtpRequestSchema) {}

class VerifyOtpRequestDto extends createZodDto(VerifyOtpRequestSchema) {}

type SendOtpRequestInput = z.infer<typeof SendOtpRequestSchema>;
type VerifyOtpRequestInput = z.infer<typeof VerifyOtpRequestSchema>;

export {
    SendOtpRequestDto,
    SendOtpRequestSchema,
    VerifyOtpRequestDto,
    VerifyOtpRequestSchema,
};
export type { SendOtpRequestInput, VerifyOtpRequestInput };
