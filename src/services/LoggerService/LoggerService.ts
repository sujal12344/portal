import * as Sentry from '@sentry/react';

import { isDevEnv } from '$shared/utils';

import consoleInterceptors from './console-interceptors';

const loggerService = {
    init: (): void => {
        if (isDevEnv() && process.env.SENTRY !== 'enabled') {
            console.warn('Sentry is disabled in development mode');
            return;
        }
        const originalConsole = window.console;

        window.console = {
            ...originalConsole,
            log: (...args) => {
                consoleInterceptors.log?.forEach((interceptor) => {
                    interceptor(...args);
                });
                originalConsole.log(...args);
            },
        };

        Sentry.init({
            dsn: 'https://c301959b81565c7d897a4c64091df4c8@o4506956638388224.ingest.us.sentry.io/4506956640485376',
            integrations: [
                Sentry.browserTracingIntegration(),
                Sentry.browserProfilingIntegration(),
                Sentry.captureConsoleIntegration({ levels: ['error'] }),
                Sentry.feedbackIntegration({
                    // Additional SDK configuration goes in here, for example:
                    colorScheme: 'system',
                }),
                Sentry.replayIntegration({
                    // Additional SDK configuration goes in here, for example:
                    maskAllText: true,
                    blockAllMedia: true,
                }),
            ],
            tracesSampleRate: 1,
            profilesSampleRate: 1.0,
            replaysSessionSampleRate: 0.1,
            replaysOnErrorSampleRate: 1.0,
            debug: isDevEnv(),
            environment: process.env.NODE_ENV,
            attachStacktrace: true,
        });
        console.log('Sentry is enabled');
    },
    captureException: (exception): string | void =>
        isDevEnv() ? console.error(exception) : Sentry.captureException(exception),
};

export default loggerService;
