import * as Sentry from '@sentry/browser';
import { init } from '@sentry/react';
import { BrowserTracing } from '@sentry/tracing';
import { CaptureConsole } from '@sentry/integrations';

import { isDevEnv } from '$shared/utils';

import consoleInterceptors from './console-interceptors';

const loggerService = {
    init: (): void => {
        if (isDevEnv()) {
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

        init({
            dsn: 'https://b14eabe3b8bb4987ab90e1f8bcc44992@o1099543.ingest.sentry.io/6522973',
            integrations: [new BrowserTracing(), new CaptureConsole({ levels: ['error'] })],
            tracesSampleRate: 0,
            debug: isDevEnv(),
            environment: process.env.NODE_ENV,
            attachStacktrace: true,
        });
    },
    captureException: (exception: any): string | void =>
        isDevEnv() ? console.error(exception) : Sentry.captureException(exception),
};

export default loggerService;
