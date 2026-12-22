import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class PrivacyChoice extends CustomTypeormEntityBase {
    static tableName = 'privacy_choice';
    privacy_choice_id = CustomTypeormFields.AutoPK({
        db_column: 'privacy_choice_id',
    });
    share = CustomTypeormFields.Text({ db_column: 'share' });
    wa = CustomTypeormFields.Text({ db_column: 'wa' });
    sms = CustomTypeormFields.Text({ db_column: 'sms' });
    updated_at = CustomTypeormFields.Text({ db_column: 'updated_at' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
}
