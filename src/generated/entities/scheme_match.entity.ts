import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class SchemeMatch extends CustomTypeormEntityBase {
    static tableName = 'scheme_match';
    scheme_match_id = CustomTypeormFields.AutoPK({
        db_column: 'scheme_match_id',
    });
    match_status = CustomTypeormFields.Text({ db_column: 'match_status' });
    scheme_name = CustomTypeormFields.Text({ db_column: 'scheme_name' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
}
