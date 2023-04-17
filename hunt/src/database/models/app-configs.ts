import { model, Schema } from 'mongoose';

import type { IAppConfig } from '../../config/types';

const { Types } = Schema;

const appConfigSchema = new Schema<IAppConfig>({
    id: { type: Types.String, index: true, unique: true },
    name: { type: Types.String, unique: true },
    value: Types.Mixed,
    _lock: Types.Boolean,
});

const AppConfigModel = model<IAppConfig>('AppConfig', appConfigSchema, 'app-configs');

export default AppConfigModel;
