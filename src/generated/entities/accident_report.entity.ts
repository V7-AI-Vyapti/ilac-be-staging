import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class AccidentReport extends CustomTypeormEntityBase {
    static tableName = 'accident_report';
    accident_report_id = CustomTypeormFields.AutoPK({
        db_column: 'accident_report_id',
    });
    updated_at = CustomTypeormFields.Text({ db_column: 'updated_at' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    place = CustomTypeormFields.Text({ db_column: 'place' });
    detail = CustomTypeormFields.Text({ db_column: 'detail' });
    accident_code = CustomTypeormFields.Text({ db_column: 'accident_code' });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
}
