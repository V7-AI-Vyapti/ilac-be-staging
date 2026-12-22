import type { DataSource } from 'typeorm';
import {
    CustomTypeormEntityBase,
    getEntityWithName,
    type EntityModelClass,
} from '../custom_entities/custom_typeorm_entities.js';
import { TYPE_ORM_FIELD_NAME_FK } from '../custom_entities/constants.js';

function foreignKeyRelations(
    entityModel: EntityModelClass,
): Record<string, true> {
    const relations: Record<string, true> = {};
    const fields = entityModel.getModelFields();

    for (const [fieldName, field] of Object.entries(fields)) {
        if (field.kind === TYPE_ORM_FIELD_NAME_FK) {
            relations[fieldName] = true;
        }
    }

    return relations;
}

export async function getAllEntityRecords(args: {
    entityName: string;
    dataSource: DataSource;
    limit?: number;
}): Promise<CustomTypeormEntityBase[]> {
    const entityModel = getEntityWithName(args.entityName, args.dataSource);
    const relations = foreignKeyRelations(entityModel);
    const findOptions: {
        take?: number;
        relations?: Record<string, true>;
    } = {};

    if (typeof args.limit === 'number') {
        findOptions.take = args.limit;
    }

    if (Object.keys(relations).length > 0) {
        findOptions.relations = relations;
    }

    return entityModel.filter({}, findOptions);
}
