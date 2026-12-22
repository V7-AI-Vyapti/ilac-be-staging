import type { DataSource } from 'typeorm';
import {
    loadRows,
    phoneKey,
    readId,
    readText,
    updateRow,
    type Row,
} from './rows.js';

const CONSENT_OTP = '730528';

const PAYLOAD_RETURN = [
    {
        attribute_name: 'payload',
        attribute_data_type: 'object',
        order: 1,
    },
];

function mobileFromEmail(email: unknown): string {
    const text = String(email ?? '');
    const localPart = text.split('@')[0] ?? '';

    return phoneKey(localPart);
}

function isLiveWorker(worker: Row): boolean {
    return readText(worker, 'intake_status') !== 'duplicate';
}

async function currentWorker(
    dataSource: DataSource,
    currentUserEmail: unknown,
): Promise<Row> {
    const mobile = mobileFromEmail(currentUserEmail);
    const workers = await loadRows(dataSource, 'worker');
    let matchedWorker: Row | undefined;

    for (const worker of workers) {
        if (!isLiveWorker(worker)) {
            continue;
        }

        if (phoneKey(worker.phone) !== mobile || mobile.length !== 10) {
            continue;
        }

        const isFirstMatch = !matchedWorker;
        const isEarlierWorker =
            matchedWorker !== undefined &&
            workerIdOf(worker) < workerIdOf(matchedWorker);

        if (isFirstMatch || isEarlierWorker) {
            matchedWorker = worker;
        }
    }

    if (matchedWorker) {
        return matchedWorker;
    }

    throw new Error(
        'This mobile number is not registered. Ask the Field Staff to register you.',
    );
}

function workerIdOf(worker: Row): number {
    return readId(worker, 'worker_id');
}

async function rowsForWorker(
    dataSource: DataSource,
    entityName: string,
    workerId: number,
): Promise<Row[]> {
    const rows = await loadRows(dataSource, entityName);
    const matched: Row[] = [];

    for (const row of rows) {
        if (readId(row, 'worker_id') === workerId) {
            matched.push(row);
        }
    }

    return matched;
}

function firstName(fullName: string): string {
    const parts = fullName.trim().split(/\s+/);

    return parts[0] ?? fullName;
}

function initials(fullName: string): string {
    const parts = fullName.trim().split(/\s+/);
    const letters: string[] = [];

    for (const part of parts) {
        if (part.length === 0) {
            continue;
        }

        letters.push(part[0].toUpperCase());

        if (letters.length === 2) {
            break;
        }
    }

    return letters.join('');
}

function maskAadhaar(worker: Row): string {
    const last4 = readText(worker, 'aadhaar_last4');

    if (last4.length === 0) {
        return 'XXXX XXXX XXXX';
    }

    return `XXXX XXXX ${last4}`;
}

function displayMobile(phone: string): string {
    const digits = phoneKey(phone);

    if (digits.length !== 10) {
        return phone;
    }

    return `${digits.slice(0, 5)} ${digits.slice(5)}`;
}

function flagOn(worker: Row, key: string): boolean {
    const value = readText(worker, key).toLowerCase();

    return value === 'yes' || value === 'true' || value === '1';
}

function languageOf(worker: Row): string {
    const language = readText(worker, 'language');

    if (language === 'te') {
        return 'te';
    }

    return 'en';
}

function bocwState(worker: Row): string {
    const state = readText(worker, 'bocw_state');

    if (state === 'registered') {
        return 'registered';
    }

    return 'progress';
}

function uniqueDependents(dependents: Row[]): Row[] {
    const seen = new Set<string>();
    const unique: Row[] = [];

    for (const dependent of dependents) {
        const key = `${readText(dependent, 'full_name')}|${readText(dependent, 'relationship')}`;

        if (seen.has(key)) {
            continue;
        }

        seen.add(key);
        unique.push(dependent);
    }

    return unique;
}

async function familyCount(
    dataSource: DataSource,
    workerId: number,
): Promise<number> {
    const dependents = uniqueDependents(
        await rowsForWorker(dataSource, 'dependent', workerId),
    );

    return dependents.length + 1;
}

async function workerCard(
    dataSource: DataSource,
    worker: Row,
): Promise<Row> {
    const workerId = workerIdOf(worker);
    const fullName = readText(worker, 'full_name');

    return {
        name: firstName(fullName),
        full: fullName,
        mobile: displayMobile(readText(worker, 'phone')),
        aadhaar: maskAadhaar(worker),
        uan: readText(worker, 'uan'),
        prv: readText(worker, 'provisional_id'),
        enr: readText(worker, 'enrolment_id'),
        bocwNo: readText(worker, 'bocw_registration_no'),
        trade: readText(worker, 'trade'),
        address: readText(worker, 'address'),
        district: readText(worker, 'district'),
        bank: readText(worker, 'bank_masked') || readText(worker, 'bank_account'),
        riceCard:
            readText(worker, 'rice_card_masked') ||
            readText(worker, 'ration_card'),
        experience: readText(worker, 'experience'),
        preferredDistricts: readText(worker, 'preferred_districts'),
        fieldStaff: {
            name: readText(worker, 'field_staff_name') || 'Ramesh',
            mobile: displayMobile(
                readText(worker, 'field_staff_mobile') || '9849022117',
            ),
        },
        dob: readText(worker, 'date_of_birth'),
        familyCount: await familyCount(dataSource, workerId),
    };
}

async function profileCard(
    dataSource: DataSource,
    worker: Row,
): Promise<Row> {
    const workerId = workerIdOf(worker);
    const count = await familyCount(dataSource, workerId);
    const bocw =
        bocwState(worker) === 'registered'
            ? `Registered · ${readText(worker, 'bocw_registration_no')}`
            : `In progress · ${readText(worker, 'enrolment_id')}`;

    return {
        name: readText(worker, 'full_name'),
        gender: readText(worker, 'gender'),
        dob: `${readText(worker, 'date_of_birth')} (${readText(worker, 'age')} yrs)`,
        mobile: displayMobile(readText(worker, 'phone')),
        education: readText(worker, 'education'),
        address: readText(worker, 'address'),
        trade: readText(worker, 'trade'),
        experience: readText(worker, 'experience'),
        workType: 'Building & construction',
        preferredArea: readText(worker, 'preferred_districts'),
        aadhaar: maskAadhaar(worker),
        uan: readText(worker, 'uan'),
        ilac: readText(worker, 'provisional_id'),
        bank: readText(worker, 'bank_masked') || readText(worker, 'bank_account'),
        riceCard:
            readText(worker, 'rice_card_masked') ||
            readText(worker, 'ration_card'),
        nominee: 'Not recorded – ask the Field Staff',
        house: readText(worker, 'house_type'),
        healthCover: readText(worker, 'health_cover'),
        bocw,
        familyMembers: String(count),
    };
}

async function sessionCard(
    dataSource: DataSource,
    worker: Row,
): Promise<Row> {
    const counselling = await rowsForWorker(
        dataSource,
        'counselling',
        workerIdOf(worker),
    );
    const latest = counselling[counselling.length - 1];

    return {
        signed: true,
        lang: languageOf(worker),
        bocw: bocwState(worker),
        regOk: flagOn(worker, 'registration_approved'),
        registrationVerified: flagOn(worker, 'registration_verified'),
        prefs: {
            sms: true,
            wa: true,
            share: true,
        },
        cnsWhen: latest ? readText(latest, 'follow_up') : '',
        ref: {
            tv: readText(worker, 'referral_tv') || 'wait',
            nb: readText(worker, 'referral_nb') || 'wait',
        },
        offer: readText(worker, 'offer_status') || 'pending',
    };
}

function paginate(args: {
    items: Row[];
    page: unknown;
    limit: unknown;
}): { items: Row[]; pagination: Row } {
    const page = positiveInt(args.page, 1);
    const total = args.items.length;
    const limit =
        args.limit === undefined ||
        args.limit === null ||
        String(args.limit).trim().length === 0
            ? total === 0
                ? 1
                : total
            : positiveInt(args.limit, total === 0 ? 1 : total);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const start = (page - 1) * limit;
    const items = args.items.slice(start, start + limit);

    return {
        items,
        pagination: {
            page,
            limit,
            total,
            totalPages,
            hasNext: page < totalPages,
            hasPrevious: page > 1,
        },
    };
}

function positiveInt(value: unknown, fallback: number): number {
    const parsed = typeof value === 'number' ? value : Number(value);

    if (!Number.isInteger(parsed) || parsed < 1) {
        return fallback;
    }

    return parsed;
}

function nextCode(prefix: string, rows: Row[]): string {
    const next = rows.length + 1;

    return `${prefix}${String(next).padStart(4, '0')}`;
}

async function saveWorkerPatch(
    dataSource: DataSource,
    worker: Row,
    patch: Row,
): Promise<void> {
    await updateRow(dataSource, 'worker', workerIdOf(worker), patch);
}

export {
    CONSENT_OTP,
    PAYLOAD_RETURN,
    bocwState,
    currentWorker,
    displayMobile,
    familyCount,
    firstName,
    flagOn,
    initials,
    languageOf,
    nextCode,
    paginate,
    profileCard,
    rowsForWorker,
    saveWorkerPatch,
    sessionCard,
    uniqueDependents,
    workerCard,
    workerIdOf,
};
