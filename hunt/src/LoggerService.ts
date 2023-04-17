import * as sentryLoggerService from '@sentry/node';
import '@sentry/tracing';
import type { CaptureContext } from '@sentry/types';

import { configService } from './config/ConfigService';
import { log } from './utils';

export enum SentryLoggingTags {
    BU = 'BU',
    gRPC = 'gRPC',
    Mongo = 'Mongo',
    Hunt = 'Hunt',
    PAYMENT_JOB = 'Payment Job',
}

const getSentryLoggerService = () => {
    if (process.env.NODE_ENV === 'production' && !process.env.LOCAL_PROD) {
        sentryLoggerService.init({
            dsn: configService.getValue('SENTRY_KEY'),
            debug: process.env.NODE_ENV !== 'production',
            environment: process.env.NODE_ENV,
            attachStacktrace: true,
            tracesSampleRate: 1.0,
        });

        return sentryLoggerService;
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
