import type { CustomTypeormEntityBase } from '../custom_entities/custom_typeorm_entities.js';

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isRelatedRecord(
    value: Record<string, unknown>,
    fieldName: string,
): boolean {
    if ('id' in value) {
        return true;
    }

    const sameField = value[fieldName];

    return typeof sameField === 'number' || typeof sameField === 'string';
}

function readForeignKeyId(
    value: Record<string, unknown>,
    fieldName: string,
): unknown {
    const sameField = value[fieldName];

    if (typeof sameField === 'number' || typeof sameField === 'string') {
        return sameField;
    }

    if (typeof value.id === 'number' || typeof value.id === 'string') {
        return value.id;
    }

    return value;
}

function serializeEntityRecord(
    record: CustomTypeormEntityBase,
): Record<string, unknown> {
    const plain: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(record)) {
        if (value instanceof Date) {
            plain[key] = value.toISOString();
            continue;
        }

        if (isPlainObject(value) && isRelatedRecord(value, key)) {
            plain[key] = readForeignKeyId(value, key);
            continue;
        }

        plain[key] = value;
    }

    return plain;
}

export function entityRecordsToDictList(args: {
    records: CustomTypeormEntityBase[];
}): Record<string, unknown>[] {
    return args.records.map(serializeEntityRecord);
}
