import * as sentryLogger from '@sentry/node';
import type { CaptureContext } from '@sentry/types';
const { nodeProfilingIntegration } = require('@sentry/profiling-node');

import { configService } from '../../../../cache-common/ConfigService';
import { log } from './console';

if ((process.env.NODE_ENV === 'production' && !process.env.LOCAL_PROD) || process.env.SENTRY === 'enabled') {
    sentryLogger.init({
        dsn: 'https://b91d3b7d0f6b71fa65739fcdc41dfa1a@sentry.blackturtle.eu/2',
        integrations: [
            // Add our Profiling integration
            nodeProfilingIntegration(),
            sentryLogger.captureConsoleIntegration({
                levels: ['error'],
            }),
            sentryLogger.debugIntegration(),
            sentryLogger.extraErrorDataIntegration(),
            sentryLogger.sessionTimingIntegration(),
        ],
        debug: process.env.NODE_ENV !== 'production',
        environment: process.env.NODE_ENV,
        attachStacktrace: true,
        tracesSampleRate: 1.0,
        initialScope: {
            tags: {
                service: 'cache-writer',
            },
        },
        // Set sampling rate for profiling
        // This is relative to tracesSampleRate
        profilesSampleRate: 1.0,
    });
}

const getSentryLoggerService = () => {
    if ((process.env.NODE_ENV === 'production' && !process.env.LOCAL_PROD) || process.env.SENTRY === 'enabled') {
        sentryLogger.init({
            dsn: configService.getValue('WRITER_SENTRY_KEY'),
            integrations: [
                // Add our Profiling integration
                nodeProfilingIntegration(),
                sentryLogger.captureConsoleIntegration({
                    levels: ['error'],
                }),
                sentryLogger.debugIntegration(),
                sentryLogger.extraErrorDataIntegration(),
                sentryLogger.sessionTimingIntegration(),
            ],
            debug: false,
            environment: process.env.NODE_ENV,
            attachStacktrace: true,
            tracesSampleRate: 1.0,
            initialScope: {
                tags: {
                    service: 'cache-writer-service',
                },
            },
        });
        log('Sentry is enabled');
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
