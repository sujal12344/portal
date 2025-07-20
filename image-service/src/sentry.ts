import * as Sentry from '@sentry/node';
import { nodeProfilingIntegration } from '@sentry/profiling-node';

// Ensure to call this before importing any other modules!
if ((process.env.NODE_ENV === 'production' && !process.env.LOCAL_PROD) || process.env.SENTRY === 'enabled') {
    Sentry.init({
        dsn: 'https://b91d3b7d0f6b71fa65739fcdc41dfa1a@sentry.blackturtle.eu/2',
        integrations: [
            nodeProfilingIntegration(),
            Sentry.captureConsoleIntegration({
                levels: ['error'], // Only errors
            }),
            Sentry.extraErrorDataIntegration({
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
                service: 'image-service',
            },
        },
        profilesSampleRate: 1.0,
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
        transport: (options) => Sentry.makeNodeTransport({ ...options }),
    });
}
