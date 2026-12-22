import { AUTH_MOBILE_OTP } from '../auth.constants.js';

type OtpChallenge = {
    mobile: string;
    otp: string;
    expiresAt: number;
};

const otpChallenges = new Map<string, OtpChallenge>();

function digitsOnly(value: string): string {
    return value.replace(/\D/g, '');
}

function normalizeMobile(value: string): string | null {
    const digits = digitsOnly(value);

    if (digits.length !== 10) {
        return null;
    }

    return digits;
}

function workerEmailFromMobile(mobile: string): string {
    return `${mobile}@${AUTH_MOBILE_OTP.WORKER_EMAIL_DOMAIN}`;
}

function mobileFromWorkerEmail(email: string): string | null {
    const suffix = `@${AUTH_MOBILE_OTP.WORKER_EMAIL_DOMAIN}`;

    if (!email.endsWith(suffix)) {
        return null;
    }

    return normalizeMobile(email.slice(0, email.length - suffix.length));
}

function demoOtp(): string {
    const configured = process.env.AUTH_DEMO_OTP?.trim() ?? '';

    if (configured.length === AUTH_MOBILE_OTP.LENGTH) {
        return configured;
    }

    return AUTH_MOBILE_OTP.DEMO_OTP;
}

function storeOtpChallenge(args: { mobile: string; otp: string }): void {
    otpChallenges.set(args.mobile, {
        mobile: args.mobile,
        otp: args.otp,
        expiresAt: Date.now() + AUTH_MOBILE_OTP.TTL_MS,
    });
}

function readOtpChallenge(mobile: string): OtpChallenge | null {
    const challenge = otpChallenges.get(mobile);

    if (!challenge) {
        return null;
    }

    if (challenge.expiresAt < Date.now()) {
        otpChallenges.delete(mobile);
        return null;
    }

    return challenge;
}

function clearOtpChallenge(mobile: string): void {
    otpChallenges.delete(mobile);
}

export {
    clearOtpChallenge,
    demoOtp,
    mobileFromWorkerEmail,
    normalizeMobile,
    readOtpChallenge,
    storeOtpChallenge,
    workerEmailFromMobile,
};
