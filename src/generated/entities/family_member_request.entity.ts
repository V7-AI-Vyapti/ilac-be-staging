import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class FamilyMemberRequest extends CustomTypeormEntityBase {
    static tableName = 'family_member_request';
    family_member_request_id = CustomTypeormFields.AutoPK({
        db_column: 'family_member_request_id',
    });
    updated_at = CustomTypeormFields.Text({ db_column: 'updated_at' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    note = CustomTypeormFields.Text({ db_column: 'note' });
    relationship = CustomTypeormFields.Text({ db_column: 'relationship' });
    full_name = CustomTypeormFields.Text({ db_column: 'full_name' });
    request_code = CustomTypeormFields.Text({ db_column: 'request_code' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
}
