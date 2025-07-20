import * as sentryLogger from '@sentry/node';
import type { CaptureContext } from '@sentry/types';
const { nodeProfilingIntegration } = require('@sentry/profiling-node');

import { configService } from '../../../../cache-common/ConfigService';
import { log } from './console';

if ((process.env.NODE_ENV === 'production' && !process.env.LOCAL_PROD) || process.env.SENTRY === 'enabled') {
    sentryLogger.init({
        dsn: 'https://b91d3b7d0f6b71fa65739fcdc41dfa1a@sentry.blackturtle.eu/2',
        integrations: [
            nodeProfilingIntegration(),
            sentryLogger.captureConsoleIntegration({
                levels: ['error'], // Only errors
            }),
            sentryLogger.extraErrorDataIntegration({
                captureErrorCause: true,
            }),
        ],
        environment: process.env.NODE_ENV,
        attachStacktrace: true,
        tracesSampleRate: 0.2,
        maxBreadcrumbs: 10, // Limits breadcrumbs to reduce verbose logs

        // Replaces deprecated sessionTimingIntegration
        autoSessionTracking: true, // Enables automatic session tracking
        release: process.env.npm_package_version || '1.0.0', // Version for Release Health

        initialScope: {
            tags: {
                service: 'cache-writer',
            },
        },
        profilesSampleRate: 0.2,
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
            if (process.env.NODE_ENV !== 'production') {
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
        // Adds transport configuration
        transport: (options) => sentryLogger.makeNodeTransport({ ...options }),
    });
}

const getSentryLoggerService = () => {
    if ((process.env.NODE_ENV === 'production' && !process.env.LOCAL_PROD) || process.env.SENTRY === 'enabled') {
        sentryLogger.init({
            dsn: configService.getValue('WRITER_SENTRY_KEY'),
            integrations: [
                nodeProfilingIntegration(),
                sentryLogger.captureConsoleIntegration({
                    levels: ['error'], // Only errors
                }),
                sentryLogger.extraErrorDataIntegration({
                    captureErrorCause: true,
                }),
            ],
            environment: process.env.NODE_ENV,
            attachStacktrace: true,
            tracesSampleRate: 0.2,
            maxBreadcrumbs: 10, // Limits breadcrumbs to reduce verbose logs

            // Replaces deprecated sessionTimingIntegration
            autoSessionTracking: true, // Enables automatic session tracking
            release: process.env.npm_package_version || '1.0.0', // Version for Release Health

            initialScope: {
                tags: {
                    service: 'cache-writer-service',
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
                if (process.env.NODE_ENV !== 'production') {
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
            // Adds transport configuration
            transport: (options) => sentryLogger.makeNodeTransport({ ...options }),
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
