import {
    BlockchainUpdates,
    type BlockchainUpdated,
    type IUpdatesListener,
    type LogLevel,
} from 'waves-grpc-services-client';
import { withDate } from '../services/logger/log-formatter';
import { sendMessage } from '../services/telegram';

export interface FailoverConfig {
    label: string;
    urls: string[];
    logLevel: LogLevel;
    logFormat: typeof withDate;
    onData: (value: BlockchainUpdated) => Promise<void>;
    reconnectDelayMs?: number;
    maxReconnectAttempts?: number;
    heartbeatTimeoutMs?: number;
    connectionStabilityWindowMs?: number;
    endpointCooldownMs?: number;
}

interface EndpointHealth {
    url: string;
    consecutiveFailures: number;
    lastFailureTime: number;
    blacklistedUntil: number;
    totalConnections: number;
    successfulConnections: number;
}

export class GrpcFailoverManager {
    private config: FailoverConfig;
    private currentUrlIndex = 0;
    private listener: IUpdatesListener | null = null;
    private isShuttingDown = false;
    private isReconnecting = false;
    private reconnectAttempts = 0;

    private readonly MAX_RECONNECT_ATTEMPTS: number;
    private readonly BASE_RECONNECT_DELAY_MS: number;
    private readonly HEARTBEAT_TIMEOUT_MS: number;
    private readonly CONNECTION_STABILITY_WINDOW_MS: number;
    private readonly ENDPOINT_COOLDOWN_MS: number;
    private lastHeight = 0;
    private lastDataReceived = Date.now();
    private heartbeatInterval: NodeJS.Timeout | null = null;

    // Endpoint health tracking
    private endpointHealth: Map<string, EndpointHealth> = new Map();
    private connectionStartTime = 0;
    private stabilityCheckTimeout: NodeJS.Timeout | null = null;

    constructor(config: FailoverConfig) {
        this.config = config;
        this.BASE_RECONNECT_DELAY_MS = config.reconnectDelayMs || 5000;
        this.MAX_RECONNECT_ATTEMPTS = config.maxReconnectAttempts || 30;
        this.HEARTBEAT_TIMEOUT_MS = config.heartbeatTimeoutMs || 120000;
        this.CONNECTION_STABILITY_WINDOW_MS = config.connectionStabilityWindowMs || 30000;
        this.ENDPOINT_COOLDOWN_MS = config.endpointCooldownMs || 300000;

        if (!config.urls || config.urls.length === 0) {
            throw new Error('[GrpcFailover] No gRPC URLs provided');
        }

        // Initialize health tracking for all endpoints
        config.urls.forEach((url) => {
            this.endpointHealth.set(url, {
                url,
                consecutiveFailures: 0,
                lastFailureTime: 0,
                blacklistedUntil: 0,
                totalConnections: 0,
                successfulConnections: 0,
            });
        });

        console.info(
            `[${this.config.label}] Initialized with ${config.urls.length} endpoint(s): ${config.urls.join(', ')}`,
        );
        console.info(
            `[${this.config.label}] Stability window: ${this.CONNECTION_STABILITY_WINDOW_MS}ms, Cooldown: ${this.ENDPOINT_COOLDOWN_MS}ms`,
        );

        // Graceful shutdown handling
        process.on('SIGINT', () => void this.stop());
        process.on('SIGTERM', () => void this.stop());
    }

    private getCurrentUrl(): string {
        return this.config.urls[this.currentUrlIndex];
    }

    private moveToNextUrl(): string {
        const oldUrl = this.getCurrentUrl();
        const now = Date.now();
        const startIndex = this.currentUrlIndex;
        let attempts = 0;

        // Try to find a non-blacklisted endpoint
        while (attempts < this.config.urls.length) {
            this.currentUrlIndex = (this.currentUrlIndex + 1) % this.config.urls.length;
            const newUrl = this.getCurrentUrl();
            const health = this.endpointHealth.get(newUrl);

            if (health && health.blacklistedUntil > now) {
                const remainingCooldown = Math.ceil((health.blacklistedUntil - now) / 1000);
                console.warn(
                    `[${this.config.label}] Skipping blacklisted endpoint ${newUrl} (cooldown: ${remainingCooldown}s, failures: ${health.consecutiveFailures})`,
                );
                attempts++;
                continue;
            }

            console.info(`[${this.config.label}] Switching endpoint: ${oldUrl} → ${newUrl}`);
            this.logEndpointHealth(newUrl);
            return newUrl;
        }

        // If all endpoints are blacklisted clear blacklists and use next one
        console.warn(`[${this.config.label}] All endpoints are blacklisted, clearing all cooldowns`);
        this.endpointHealth.forEach((health) => {
            health.blacklistedUntil = 0;
        });
        this.currentUrlIndex = (startIndex + 1) % this.config.urls.length;
        const newUrl = this.getCurrentUrl();
        console.info(`[${this.config.label}] Force switching to: ${oldUrl} → ${newUrl}`);
        return newUrl;
    }

    private stopHeartbeat(): void {
        if (this.heartbeatInterval) {
            clearInterval(this.heartbeatInterval);
            this.heartbeatInterval = null;
        }
        if (this.stabilityCheckTimeout) {
            clearTimeout(this.stabilityCheckTimeout);
            this.stabilityCheckTimeout = null;
        }
    }

    private logEndpointHealth(url: string): void {
        const health = this.endpointHealth.get(url);
        if (health) {
            const successRate =
                health.totalConnections > 0
                    ? ((health.successfulConnections / health.totalConnections) * 100).toFixed(1)
                    : 'N/A';
            console.info(
                `[${this.config.label}] Endpoint ${url} stats: ${health.successfulConnections}/${health.totalConnections} successful (${successRate}%), consecutive failures: ${health.consecutiveFailures}`,
            );
        }
    }

    private recordEndpointFailure(url: string): void {
        const health = this.endpointHealth.get(url);
        if (!health) return;

        const now = Date.now();
        health.consecutiveFailures++;
        health.lastFailureTime = now;
        health.totalConnections++;

        // Blacklist after 3 consecutive failures
        if (health.consecutiveFailures >= 3) {
            health.blacklistedUntil = now + this.ENDPOINT_COOLDOWN_MS;
            const message = `[${this.config.label}] BLACKLISTING endpoint ${url} for ${this.ENDPOINT_COOLDOWN_MS / 1000}s (${health.consecutiveFailures} consecutive failures)`;
            console.error(message);
        }

        this.logEndpointHealth(url);
    }

    private recordEndpointSuccess(url: string): void {
        const health = this.endpointHealth.get(url);
        if (!health) return;

        health.consecutiveFailures = 0;
        health.successfulConnections++;
        health.totalConnections++;
        health.blacklistedUntil = 0;

        console.info(`[${this.config.label}] ✅ Endpoint ${url} stable and streaming data`);
        this.logEndpointHealth(url);
    }

    private startHeartbeat(): void {
        this.stopHeartbeat();
        this.connectionStartTime = Date.now();

        const checkInterval = 5000;

        this.heartbeatInterval = setInterval(() => {
            const elapsed = Date.now() - this.lastDataReceived;

            if (elapsed > this.HEARTBEAT_TIMEOUT_MS) {
                console.error(`[${this.config.label}] No data received for ${elapsed}ms — triggering failover`);
                this.stopHeartbeat();
                const currentUrl = this.getCurrentUrl();
                this.recordEndpointFailure(currentUrl);
                const resumeFrom = Math.max(this.lastHeight - 3, 0);
                void this.reconnect(resumeFrom);
            }
        }, checkInterval);

        // Start connection stability check
        this.startStabilityMonitoring();
    }

    private startStabilityMonitoring(): void {
        const currentUrl = this.getCurrentUrl();

        // Mark connection as stable after stability window
        // Failover is triggered by:
        // 1. Heartbeat timeout (120s no data received)
        // 2. Connection errors during start/reconnect
        // Status changes (STOPPED/CONNECTING/CONNECTED) are NORMAL gRPC behavior
        this.stabilityCheckTimeout = setTimeout(() => {
            const timeSinceStart = Date.now() - this.connectionStartTime;
            console.info(`[${this.config.label}] Connection stable after ${timeSinceStart}ms`);
            this.recordEndpointSuccess(currentUrl);
        }, this.CONNECTION_STABILITY_WINDOW_MS);
    }

    private async reconnect(from: number): Promise<void> {
        if (this.isShuttingDown) {
            console.info(`[${this.config.label}] Shutdown in progress — skipping reconnect`);
            return;
        }
        if (this.isReconnecting) {
            console.warn(`[${this.config.label}] Reconnect already in progress — skipping`);
            return;
        }

        this.isReconnecting = true;
        this.reconnectAttempts++;

        try {
            if (this.reconnectAttempts > this.MAX_RECONNECT_ATTEMPTS) {
                console.error(
                    `[${this.config.label}] Max reconnect attempts (${this.MAX_RECONNECT_ATTEMPTS}) reached. All nodes may be down.`,
                );
                this.reconnectAttempts = 0;
                await new Promise((r) => setTimeout(r, this.BASE_RECONNECT_DELAY_MS * 2));
            }

            // Switch to next endpoint for failover
            const url = this.moveToNextUrl();
            console.info(
                `[${this.config.label}] Attempting reconnect to ${url} (attempt ${this.reconnectAttempts}/${this.MAX_RECONNECT_ATTEMPTS})`,
            );

            // Stop current listener if active (may already be stopped by failover trigger)
            if (this.listener) {
                try {
                    await this.listener.stop();
                } catch (err: any) {
                    // Ignore "Channel has been shut down" - expected when connection is already dead
                    if (!err?.message?.includes('Channel has been shut down')) {
                        console.warn(`[${this.config.label}] Error stopping old listener:`, err);
                    }
                }
                this.listener = null;
            }

            // Attempt new connection
            this.listener = await this.startConnection(url, from);
            this.reconnectAttempts = 0;
            console.info(`[${this.config.label}] Reconnected successfully to ${url} from height ${from}`);
            this.startHeartbeat();
        } catch (error: any) {
            // Check if height exceeds blockchain stop retrying and provide diagnostics
            const errorString = String(error.message || error.details || error || '');
            const isHeightMismatch =
                errorString.includes('exceeds current blockchain height') ||
                errorString.includes('Requested start height exceeds') ||
                (error.code === 3 && error.details?.includes('exceeds'));

            if (isHeightMismatch) {
                console.error(`[${this.config.label}] HEIGHT MISMATCH DURING RECONNECT`);
                console.error(`[${this.config.label}]   Requested height: ${from}`);
                console.error(`[${this.config.label}]   gRPC node: ${this.getCurrentUrl()}`);
                console.error(`[${this.config.label}]   Error message: ${error.message || 'N/A'}`);
                console.error(`[${this.config.label}]   Error details: ${error.details || 'N/A'}`);
                console.error(`[${this.config.label}]   Stopping reconnect attempts - manual intervention required`);

                this.isReconnecting = false;
                this.isShuttingDown = true; // Prevent further reconnect attempts
                return;
            }

            console.error(`[${this.config.label}] Reconnect failed:`, error);

            // Record failure for current endpoint
            const failedUrl = this.getCurrentUrl();
            this.recordEndpointFailure(failedUrl);

            // Exponential backoff with cap
            const delay = Math.min(this.BASE_RECONNECT_DELAY_MS * Math.pow(2, this.reconnectAttempts), 60000);
            console.info(`[${this.config.label}] Retrying in ${delay / 1000}s`);
            await new Promise((r) => setTimeout(r, delay));
            void this.reconnect(from);
        } finally {
            this.isReconnecting = false;
        }
    }

    private startConnection(url: string, from: number): Promise<IUpdatesListener> {
        const wrappedOnData = async (value: BlockchainUpdated) => {
            this.lastDataReceived = Date.now();

            if (value.update === 'append') {
                this.lastHeight = value.height;
            }

            try {
                await this.config.onData(value);
            } catch (error) {
                console.error(`[${this.config.label}] Error processing data @${value.height}:`, error);
            }
        };

        return BlockchainUpdates.builder()
            .label(this.config.label)
            .buAddress(url)
            .logLevel(this.config.logLevel)
            .logFormat(this.config.logFormat)
            .onData(wrappedOnData)
            .from(from)
            .build()
            .start();
    }

    async start(from: number): Promise<IUpdatesListener> {
        const url = this.getCurrentUrl();
        console.info(`[${this.config.label}] Starting connection to ${url} from height ${from}`);

        this.lastHeight = from;
        this.lastDataReceived = Date.now();

        // Start connection asynchronously - don't wait for it
        const connectionPromise = this.startConnection(url, from);

        try {
            this.listener = await connectionPromise;

            // Start heartbeat AFTER listener is set so stability monitoring can hook into status changes
            this.startHeartbeat();

            return this.listener;
        } catch (error: any) {
            // Clean up failed listener
            if (this.listener) {
                try {
                    await this.listener.stop();
                } catch (_) {
                    // Ignore cleanup errors
                }
                this.listener = null;
            }

            // Check if height exceeds blockchain
            if (
                error.message?.includes('exceeds current blockchain height') ||
                error.details?.includes('exceeds current blockchain height')
            ) {
                console.error(`[${this.config.label}] HEIGHT MISMATCH DETECTED`);
                console.error(`[${this.config.label}] Requested height: ${from}`);
                console.error(`[${this.config.label}] gRPC node: ${url}`);
                console.error(`[${this.config.label}] Error: ${error.message}`);
                console.error(`[${this.config.label}] This means MongoDB has wrong height`);
                console.error(
                    `[${this.config.label}] ACTION REQUIRED: Manually verify and clear MongoDB cursor for ${this.config.label}`,
                );

                throw new Error(
                    `Height mismatch: Requested ${from} exceeds blockchain on ${url}. Manual intervention required.`,
                );
            }

            console.error(`[${this.config.label}] Initial connection failed to ${url}:`, error);
            this.recordEndpointFailure(url);
            console.info(`[${this.config.label}] Starting failover reconnection...`);

            // Start reconnect in background
            void this.reconnect(from);

            // Return a stub listener that delegates to the real listener once reconnected
            const stubListener: IUpdatesListener = {
                stop: async () => {
                    await this.stop();
                },
                start: async () => {
                    if (this.listener) return this.listener.start();
                },
                pause: () => {
                    if (this.listener) this.listener.pause();
                },
                resume: () => {
                    if (this.listener) this.listener.resume();
                },
                getStatus: () => this.listener?.getStatus() || 'STOPPED',
                onStatusChange: (callback: any) => {
                    if (this.listener) return this.listener.onStatusChange(callback);
                    return () => {}; // No-op unsubscribe if listener not ready yet
                },
            };

            return stubListener;
        }
    }

    async stop(): Promise<void> {
        if (this.isShuttingDown) return;

        this.isShuttingDown = true;
        console.info(`[${this.config.label}] Shutting down gracefully...`);

        this.stopHeartbeat();

        if (this.listener) {
            try {
                await this.listener.stop();
            } catch (error) {
                console.error(`[${this.config.label}] Error stopping listener:`, error);
            }
            this.listener = null;
        }

        console.info(`[${this.config.label}] gRPC failover manager stopped.`);
    }
}
