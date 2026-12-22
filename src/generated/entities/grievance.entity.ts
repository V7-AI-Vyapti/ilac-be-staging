import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Grievance extends CustomTypeormEntityBase {
    static tableName = 'grievance';
    grievance_id = CustomTypeormFields.AutoPK({ db_column: 'grievance_id' });
    updated_at = CustomTypeormFields.Text({ db_column: 'updated_at' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    detail = CustomTypeormFields.Text({ db_column: 'detail' });
    category = CustomTypeormFields.Text({ db_column: 'category' });
    grievance_code = CustomTypeormFields.Text({ db_column: 'grievance_code' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
}
