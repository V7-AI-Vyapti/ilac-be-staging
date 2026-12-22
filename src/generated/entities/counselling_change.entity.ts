import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class CounsellingChange extends CustomTypeormEntityBase {
    static tableName = 'counselling_change';
    counselling_change_id = CustomTypeormFields.AutoPK({
        db_column: 'counselling_change_id',
    });
    updated_at = CustomTypeormFields.Text({ db_column: 'updated_at' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    note = CustomTypeormFields.Text({ db_column: 'note' });
    requested_when = CustomTypeormFields.Text({ db_column: 'requested_when' });
    action = CustomTypeormFields.Text({ db_column: 'action' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
}
