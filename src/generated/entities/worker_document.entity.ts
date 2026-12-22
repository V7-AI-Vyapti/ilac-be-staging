import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class WorkerDocument extends CustomTypeormEntityBase {
    static tableName = 'worker_document';
    worker_document_id = CustomTypeormFields.AutoPK({
        db_column: 'worker_document_id',
    });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    body = CustomTypeormFields.Text({ db_column: 'body' });
    file_name = CustomTypeormFields.Text({ db_column: 'file_name' });
    title = CustomTypeormFields.Text({ db_column: 'title' });
    document_code = CustomTypeormFields.Text({ db_column: 'document_code' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
}
