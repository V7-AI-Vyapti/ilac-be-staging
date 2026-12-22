import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class ReferralAsk extends CustomTypeormEntityBase {
    static tableName = 'referral_ask';
    referral_ask_id = CustomTypeormFields.AutoPK({
        db_column: 'referral_ask_id',
    });
    updated_at = CustomTypeormFields.Text({ db_column: 'updated_at' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    note = CustomTypeormFields.Text({ db_column: 'note' });
    ask_code = CustomTypeormFields.Text({ db_column: 'ask_code' });
    scheme_name = CustomTypeormFields.Text({ db_column: 'scheme_name' });
    scheme_id = CustomTypeormFields.Integer({ db_column: 'scheme_id' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
}
