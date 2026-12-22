import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class Counselling extends CustomTypeormEntityBase {
    static tableName = 'counselling';
    counselling_id = CustomTypeormFields.AutoPK({
        db_column: 'counselling_id',
    });
    worker_id = CustomTypeormFields.FK({
        model_name: 'worker',
        db_column: 'worker_id',
    });
    dependent_id = CustomTypeormFields.FK({
        model_name: 'dependent',
        db_column: 'dependent_id',
    });
    counsellor_name = CustomTypeormFields.Text({
        db_column: 'counsellor_name',
    });
    notes = CustomTypeormFields.Text({ db_column: 'notes' });
    chosen_path = CustomTypeormFields.Text({ db_column: 'chosen_path' });
    referral_code = CustomTypeormFields.Text({ db_column: 'referral_code' });
    milestones = CustomTypeormFields.Text({ db_column: 'milestones' });
    follow_up = CustomTypeormFields.Text({ db_column: 'follow_up' });
    outcome = CustomTypeormFields.Text({ db_column: 'outcome' });
    recommended_path = CustomTypeormFields.Text({
        db_column: 'recommended_path',
    });
    recommended_weeks = CustomTypeormFields.Integer({
        db_column: 'recommended_weeks',
    });
    status = CustomTypeormFields.Text({ db_column: 'status' });
    district = CustomTypeormFields.Text({ db_column: 'district' });
}
