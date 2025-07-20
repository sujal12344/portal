import React from 'react';
import * as Sentry from '@sentry/react';
import { useLocation, useNavigationType, createRoutesFromChildren, matchRoutes } from 'react-router-dom';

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
            dsn: 'https://b91d3b7d0f6b71fa65739fcdc41dfa1a@sentry.blackturtle.eu/2',
            integrations: [
                Sentry.reactRouterV6BrowserTracingIntegration({
                    useEffect: React.useEffect,
                    useLocation,
                    useNavigationType,
                    createRoutesFromChildren,
                    matchRoutes,
                }),
                Sentry.browserProfilingIntegration(),
                Sentry.captureConsoleIntegration({ levels: ['error'] }), // Only errors
                Sentry.replayIntegration({
                    maskAllText: true,
                    blockAllMedia: true,
                }),
                Sentry.contextLinesIntegration(),
                Sentry.httpClientIntegration(),
                Sentry.replayCanvasIntegration(),
                Sentry.extraErrorDataIntegration({
                    captureErrorCause: true,
                }),
            ],
            tracesSampleRate: 0.2,
            profilesSampleRate: 0.2,
            replaysSessionSampleRate: 0.2,
            replaysOnErrorSampleRate: 0.2,
            environment: process.env.NODE_ENV,
            attachStacktrace: true,
            sendDefaultPii: true,
            maxBreadcrumbs: 10, // Limits breadcrumbs to reduce verbose logs

            // Replaces deprecated sessionTimingIntegration (already automatic in React)
            autoSessionTracking: true, // Enables automatic session tracking
            release: process.env.npm_package_version || '1.0.0', // Version for Release Health

            initialScope: {
                tags: {
                    service: 'web',
                },
            },
            beforeSend(event) {
                // Filters events with excessive/unnecessary information
                if (!event.level || event.modules || event.contexts) {
                    return null;
                }

                // Removes logs with integration information (always unnecessary)
                if (event.extra && event.extra.integrations) {
                    return null;
                }

                // Removes logs with very verbose request data
                if (event.request && event.request.headers && Object.keys(event.request.headers).length > 10) {
                    return null;
                }

                // Removes logs that are just data dumps without useful messages
                if (event.breadcrumbs && event.breadcrumbs.length > 20) {
                    return null;
                }

                // Removes logs containing only module/dependency information
                if (event.modules && Object.keys(event.modules).length > 50) {
                    return null;
                }

                // In development, blocks debug/info logs
                if (isDevEnv() && process.env.SENTRY !== 'enabled') {
                    if (event.level === 'debug' || event.level === 'info') {
                        return null;
                    }
                }

                // Removes logs without a useful error message
                if (!event.message && !event.exception && !event.logentry) {
                    return null;
                }

                return event;
            },
        });
        // eslint-disable-next-line no-console
        console.log('Sentry is enabled');
    },
    captureException: (exception): string | void =>
        isDevEnv() ? console.error(exception) : Sentry.captureException(exception),
};

export default loggerService;
