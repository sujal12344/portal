import axios from 'axios';

import type { Feature } from '../../types';
import { configService } from '../../config/ConfigService';
import withCache from '../../domain/withCache';
import { log } from '../../utils';
import sentryLoggerService, { SentryLoggingTags } from '../../LoggerService';

const BACKEND_URL = configService.getValue('BACKEND_URL');

const getActiveFeatures = withCache(async (): Promise<Feature[]> => {
    try {
        const { data } = await axios.get<Feature[]>(`${BACKEND_URL}/api/v1/features?detailed=true`);

        return data;
    } catch (e) {
        log('[ERROR][GET ACTIVE FEATURES]', e);
        sentryLoggerService.captureException(e, {
            tags: {
                [SentryLoggingTags.Hunt]: true,
            },
            extra: {
                message: 'Cannot get active features',
            },
        });
        return [];
    }
}, 60_000);

export default getActiveFeatures;
