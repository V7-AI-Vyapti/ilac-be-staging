import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class ProfileCorrection extends CustomTypeormEntityBase {
    static tableName = 'profile_correction';
    profile_correction_id = CustomTypeormFields.AutoPK({
        db_column: 'profile_correction_id',
    });
    updated_at = CustomTypeormFields.Text({ db_column: 'updated_at' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    reason = CustomTypeormFields.Text({ db_column: 'reason' });
    field_value = CustomTypeormFields.Text({ db_column: 'field_value' });
    field_name = CustomTypeormFields.Text({ db_column: 'field_name' });
    correction_code = CustomTypeormFields.Text({
        db_column: 'correction_code',
    });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
}
