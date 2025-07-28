import * as sentryLoggerService from '@sentry/node';
import '@sentry/tracing';
import type { CaptureContext } from '@sentry/types';
import { nodeProfilingIntegration } from '@sentry/profiling-node';

import { configService } from './config/ConfigService';
import { log } from './utils';

export enum SentryLoggingTags {
    BU = 'BU',
    gRPC = 'gRPC',
    Mongo = 'Mongo',
    Hunt = 'Hunt',
    PAYMENT_JOB = 'Payment Job',
}

if ((process.env.NODE_ENV === 'production' && !process.env.LOCAL_PROD) || process.env.SENTRY === 'enabled') {
    sentryLoggerService.init({
        dsn: 'https://b91d3b7d0f6b71fa65739fcdc41dfa1a@sentry.blackturtle.eu/2',
        integrations: [
            // Add our Profiling integration
            nodeProfilingIntegration(),
            sentryLoggerService.captureConsoleIntegration({
                levels: ['error'],
            }),
            sentryLoggerService.debugIntegration(),
            sentryLoggerService.extraErrorDataIntegration(),
            sentryLoggerService.sessionTimingIntegration(),
        ],
        debug: process.env.NODE_ENV !== 'production',
        environment: process.env.NODE_ENV,
        attachStacktrace: true,
        tracesSampleRate: 1.0,
        initialScope: {
            tags: {
                service: 'hunt',
            },
        },
        // Set sampling rate for profiling
        // This is relative to tracesSampleRate
        profilesSampleRate: 1.0,
    });
}

const getSentryLoggerService = () => {
    if ((process.env.NODE_ENV === 'production' && !process.env.LOCAL_PROD) || process.env.SENTRY === 'enabled') {
        sentryLoggerService.init({
            dsn: configService.getValue('SENTRY_KEY'),
            integrations: [
                // Add our Profiling integration
                nodeProfilingIntegration(),
                sentryLoggerService.captureConsoleIntegration({
                    levels: ['error'],
                }),
                sentryLoggerService.debugIntegration(),
                sentryLoggerService.extraErrorDataIntegration(),
                sentryLoggerService.sessionTimingIntegration(),
            ],
            debug: process.env.NODE_ENV !== 'production',
            environment: process.env.NODE_ENV,
            attachStacktrace: true,
            tracesSampleRate: 0.2,
            initialScope: {
                tags: {
                    service: 'hunt',
                },
            },
            profilesSampleRate: 0.2,
        });
        log('Sentry is enabled');
        return sentryLoggerService;
    }

    log('Sentry is disabled in development mode');

    return {
        //eslint-disable-next-line @typescript-eslint/no-explicit-any
        captureException: (exception: any, captureContext?: CaptureContext) => {
            log(exception, captureContext);
            return exception;
        },
    };
};

export default getSentryLoggerService();
