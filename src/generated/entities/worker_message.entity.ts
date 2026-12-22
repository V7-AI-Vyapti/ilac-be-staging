import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class WorkerMessage extends CustomTypeormEntityBase {
    static tableName = 'worker_message';
    worker_message_id = CustomTypeormFields.AutoPK({
        db_column: 'worker_message_id',
    });
    read_status = CustomTypeormFields.Text({ db_column: 'read_status' });
    body = CustomTypeormFields.Text({ db_column: 'body' });
    title = CustomTypeormFields.Text({ db_column: 'title' });
    channel = CustomTypeormFields.Text({ db_column: 'channel' });
    message_code = CustomTypeormFields.Text({ db_column: 'message_code' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
}
