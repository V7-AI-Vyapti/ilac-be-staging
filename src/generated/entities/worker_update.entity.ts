import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class WorkerUpdate extends CustomTypeormEntityBase {
    static tableName = 'worker_update';
    worker_update_id = CustomTypeormFields.AutoPK({
        db_column: 'worker_update_id',
    });
    seen_status = CustomTypeormFields.Text({ db_column: 'seen_status' });
    update_code = CustomTypeormFields.Text({ db_column: 'update_code' });
    body = CustomTypeormFields.Text({ db_column: 'body' });
    title = CustomTypeormFields.Text({ db_column: 'title' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
}
