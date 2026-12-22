import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class JourneyStep extends CustomTypeormEntityBase {
    static tableName = 'journey_step';
    journey_step_id = CustomTypeormFields.AutoPK({
        db_column: 'journey_step_id',
    });
    form_key = CustomTypeormFields.Text({ db_column: 'form_key' });
    screen_id = CustomTypeormFields.Text({ db_column: 'screen_id' });
    title = CustomTypeormFields.Text({ db_column: 'title' });
    step_key = CustomTypeormFields.Text({ db_column: 'step_key' });
    journey_key = CustomTypeormFields.Text({ db_column: 'journey_key' });
    sort_order = CustomTypeormFields.Integer({ db_column: 'sort_order' });
}
