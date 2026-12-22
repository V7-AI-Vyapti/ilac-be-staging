import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class JobInterest extends CustomTypeormEntityBase {
    static tableName = 'job_interest';
    job_interest_id = CustomTypeormFields.AutoPK({
        db_column: 'job_interest_id',
    });
    updated_at = CustomTypeormFields.Text({ db_column: 'updated_at' });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    demand_code = CustomTypeormFields.Text({ db_column: 'demand_code' });
    employer_demand_id = CustomTypeormFields.FK({
        model_name: 'employer_demand',
        db_column: 'employer_demand_id',
    });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
}
