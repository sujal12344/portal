import type { CaptureContext } from '@sentry/types';
import * as sentryLogger from '@sentry/node';

import { configService } from '../../../../cache-common/ConfigService';
import { log } from './console';

const getSentryLoggerService = () => {
    if (process.env.NODE_ENV === 'production' && !process.env.LOCAL_PROD) {
        sentryLogger.init({
            dsn: configService.getValue('WRITER_SENTRY_KEY'),
            debug: process.env.NODE_ENV !== 'production',
            environment: process.env.NODE_ENV,
            attachStacktrace: true,
            tracesSampleRate: 1.0,
        });

        return sentryLogger;
    }

    log('Sentry is disabled in development mode');

    return {
        captureException: (exception: any, captureContext?: CaptureContext) => {
            log(exception, captureContext);
            return exception;
        },
    };
};

export default getSentryLoggerService();
