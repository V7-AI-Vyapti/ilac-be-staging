import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class ConsentRecord extends CustomTypeormEntityBase {
    static tableName = 'consent_record';
    consent_record_id = CustomTypeormFields.AutoPK({
        db_column: 'consent_record_id',
    });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    channel = CustomTypeormFields.Text({ db_column: 'channel' });
    approved_at = CustomTypeormFields.Text({ db_column: 'approved_at' });
    reference = CustomTypeormFields.Text({ db_column: 'reference' });
    consent_type = CustomTypeormFields.Text({ db_column: 'consent_type' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
}
