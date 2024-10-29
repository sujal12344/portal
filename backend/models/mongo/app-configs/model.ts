import { Schema } from 'mongoose';

import { cacheMongoose } from '../index';
import type { AppConfig } from './types';

const { Types } = Schema;

const appConfigSchema = new Schema<AppConfig>({
    id: { type: Types.String, index: true, unique: true },
    name: { type: Types.String, unique: true },
    value: Types.Mixed,
});

const AppConfigModel = cacheMongoose.model<AppConfig>('AppConfig', appConfigSchema, 'app-configs');

export default AppConfigModel;
