import {
    BlockchainUpdates,
    type BlockchainUpdated,
    type IUpdatesListener,
    type LogLevel,
} from 'waves-grpc-services-client';
import { withDate } from '../services/logger/log-formatter';
import { sendMessage } from '../services/telegram';
import { fetchBlockchainHeight } from '../services/node-services';
import { grpcEndpointRegistry } from './grpc-endpoint-registry';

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
    firstDataTimeoutMs?: number;
    chainGatedFailover?: boolean;
}

interface EndpointHealth {
    url: string;
    consecutiveFailures: number;
    lastFailureTime: number;
    blacklistedUntil: number;
    totalConnections: number;
    successfulConnections: number;
}

// Global handler for gRPC-related unhandled rejections.
// Some internal promises in @grpc/grpc-js / waves-grpc-services-client can reject with
// "Channel has been shut down" during normal failover; we don't want these to crash the process or spam logs as unhandled rejections.
let grpcFailoverUnhandledHookInstalled = false;

if (!grpcFailoverUnhandledHookInstalled) {
    grpcFailoverUnhandledHookInstalled = true;
    process.on('unhandledRejection', (reason: any) => {
        const message =
            typeof reason === 'string'
                ? reason
                : reason?.message || (typeof reason?.toString === 'function' ? reason.toString() : '');

        if (message && message.includes('Channel has been shut down')) {
            // Expected during endpoint switches
            return;
        }

        console.error('[GrpcFailover] Unhandled rejection:', reason);
    });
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
    private readonly FIRST_DATA_TIMEOUT_MS: number;
    private readonly THRASH_WINDOW_MS: number = 30000;
    private readonly MAX_STATUS_CHANGES: number = 8;
    private readonly CHAIN_GATED_FAILOVER: boolean;
    private readonly THRASH_MAX_DURATION_MS: number = 120000; // 2 minutes
    private lastHeight = 0;
    private lastDataReceived = Date.now();
    private heartbeatInterval: NodeJS.Timeout | null = null;

    // Endpoint health tracking
    private endpointHealth: Map<string, EndpointHealth> = new Map();
    private connectionStartTime = 0;
    private stabilityCheckTimeout: NodeJS.Timeout | null = null;
    private firstDataReceived = false;
    private statusChanges: number[] = [];
    private statusUnsubscribe: (() => void) | null = null;
    private thrashStartAt: number | null = null;
    private spamSwitchTimer: NodeJS.Timeout | null = null;
    private lastPolledStatus: string | undefined;

    constructor(config: FailoverConfig) {
        this.config = config;
        this.BASE_RECONNECT_DELAY_MS = config.reconnectDelayMs || 5000;
        this.MAX_RECONNECT_ATTEMPTS = config.maxReconnectAttempts || 30;
        this.HEARTBEAT_TIMEOUT_MS = config.heartbeatTimeoutMs || 120000;
        this.CONNECTION_STABILITY_WINDOW_MS = config.connectionStabilityWindowMs || 30000;
        this.ENDPOINT_COOLDOWN_MS = config.endpointCooldownMs || 300000;
        this.FIRST_DATA_TIMEOUT_MS = config.firstDataTimeoutMs || 30000;
        this.CHAIN_GATED_FAILOVER =
            typeof config.chainGatedFailover === 'boolean'
                ? config.chainGatedFailover
                : ['1', 'true', 'yes'].includes(String(process.env.GRPC_CHAIN_GATED_FAILOVER || '').toLowerCase());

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

        // Try to find a non-blacklisted endpoint (local + global registry)
        while (attempts < this.config.urls.length) {
            this.currentUrlIndex = (this.currentUrlIndex + 1) % this.config.urls.length;
            const newUrl = this.getCurrentUrl();
            const health = this.endpointHealth.get(newUrl);

            const locallyBlacklisted = health && health.blacklistedUntil > now;
            const globallyBlacklisted = grpcEndpointRegistry.isBlacklisted(newUrl);
            if (locallyBlacklisted || globallyBlacklisted) {
                const remainingCooldown = Math.ceil((health.blacklistedUntil - now) / 1000);
                console.warn(
                    `[${this.config.label}] Skipping blacklisted endpoint ${newUrl} (local: ${locallyBlacklisted}, global: ${globallyBlacklisted}, cooldown: ${remainingCooldown}s, failures: ${health?.consecutiveFailures || 0})`,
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
        grpcEndpointRegistry.clearAll();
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
        if (this.statusUnsubscribe) {
            try {
                this.statusUnsubscribe();
            } catch (_) {
                // ignore
            }
            this.statusUnsubscribe = null;
        }
        this.statusChanges = [];
        this.thrashStartAt = null;
        if (this.spamSwitchTimer) {
            clearTimeout(this.spamSwitchTimer);
            this.spamSwitchTimer = null;
        }
        this.lastPolledStatus = undefined;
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

    private async shouldFailoverOnNoData(): Promise<boolean> {
        try {
            const chainHeight = await fetchBlockchainHeight();
            if (chainHeight > this.lastHeight) {
                console.warn(
                    `[${this.config.label}] Chain progressed without stream data: chain=${chainHeight}, stream=${this.lastHeight}`,
                );
                return true;
            }
            console.info(
                `[${this.config.label}] No data but chain hasn't moved (chain=${chainHeight}, stream=${this.lastHeight}) — holding`,
            );
            return false;
        } catch (e) {
            console.warn(
                `[${this.config.label}] Failed to verify chain height during no-data check — not failing over:`,
                e,
            );
            return false;
        }
    }

    private recordEndpointFailure(url: string): void {
        const health = this.endpointHealth.get(url);
        if (!health) return;

        const now = Date.now();
        health.consecutiveFailures++;
        health.lastFailureTime = now;
        health.totalConnections++;

        // Blacklist after 2 consecutive failures (faster response to dead endpoints)
        if (health.consecutiveFailures >= 2) {
            health.blacklistedUntil = now + this.ENDPOINT_COOLDOWN_MS;
            const message = `[${this.config.label}] BLACKLISTING endpoint ${url} for ${this.ENDPOINT_COOLDOWN_MS / 1000}s (${health.consecutiveFailures} consecutive failures)`;
            console.error(message);
            grpcEndpointRegistry.recordFailure(url, this.ENDPOINT_COOLDOWN_MS, 2);

            // Send Telegram alert for blacklisting
            void sendMessage({
                text:
                    `gRPC ENDPOINT BLACKLISTED\n` +
                    `Service: ${this.config.label}\n` +
                    `Endpoint: ${url}\n` +
                    `Failures: ${health.consecutiveFailures}\n` +
                    `Cooldown: ${this.ENDPOINT_COOLDOWN_MS / 1000}s`,
            }).catch((err) => console.error(`[${this.config.label}] Failed to send blacklist notification:`, err));
        }

        this.logEndpointHealth(url);
    }

    private recordEndpointSuccess(url: string): void {
        const health = this.endpointHealth.get(url);
        if (!health) return;

        const hadFailures = health.consecutiveFailures > 0;

        health.consecutiveFailures = 0;
        health.successfulConnections++;
        health.totalConnections++;
        health.blacklistedUntil = 0;

        console.info(`[${this.config.label}] Endpoint ${url} stable and streaming data`);
        this.logEndpointHealth(url);

        // Send recovery notification if endpoint had previous failures
        if (hadFailures) {
            void sendMessage({
                text:
                    `gRPC ENDPOINT RECOVERED\n` +
                    `Service: ${this.config.label}\n` +
                    `Endpoint: ${url}\n` +
                    `Now streaming data successfully`,
            }).catch((err) => console.error(`[${this.config.label}] Failed to send recovery notification:`, err));
        }
    }

    private startHeartbeat(): void {
        this.stopHeartbeat();
        this.connectionStartTime = Date.now();

        const checkInterval = 5000;

        this.heartbeatInterval = setInterval(() => {
            const elapsed = Date.now() - this.lastDataReceived;
            const timeSinceConnection = Date.now() - this.connectionStartTime;
            const now = Date.now();

            // Poll status if available to track spam even without onStatusChange subscription
            const status = this.listener?.getStatus ? this.listener.getStatus() : undefined;
            if (status && status !== this.lastPolledStatus) {
                this.lastPolledStatus = status as string;
                this.statusChanges.push(now);
                // Start thrash window on first change
                if (this.thrashStartAt == null) this.thrashStartAt = now;
            }
            if (this.thrashStartAt != null && now - this.thrashStartAt >= this.THRASH_MAX_DURATION_MS) {
                console.error(
                    `[${this.config.label}] Status spam persisted > ${this.THRASH_MAX_DURATION_MS / 1000}s (heartbeat poll) — forcing endpoint switch`,
                );
                this.stopHeartbeat();
                const currentUrl = this.getCurrentUrl();
                this.recordEndpointFailure(currentUrl);
                const resumeFrom = Math.max(this.lastHeight - 3, 0);
                void this.reconnect(resumeFrom);
                return;
            }

            void (async () => {
                // Aggressive first-data timeout
                if (!this.firstDataReceived && timeSinceConnection > this.FIRST_DATA_TIMEOUT_MS) {
                    let shouldFail = true;
                    if (this.CHAIN_GATED_FAILOVER) {
                        shouldFail = await this.shouldFailoverOnNoData();
                    }
                    if (shouldFail) {
                        console.error(
                            `[${this.config.label}] FIRST DATA TIMEOUT — failing over after ${this.FIRST_DATA_TIMEOUT_MS / 1000}s`,
                        );
                        this.stopHeartbeat();
                        const currentUrl = this.getCurrentUrl();
                        this.recordEndpointFailure(currentUrl);
                        const resumeFrom = Math.max(this.lastHeight - 3, 0);
                        void this.reconnect(resumeFrom);
                        return;
                    }
                }

                // Normal heartbeat timeout: no data for extended period
                if (elapsed > this.HEARTBEAT_TIMEOUT_MS) {
                    let shouldFail = true;
                    if (this.CHAIN_GATED_FAILOVER) {
                        shouldFail = await this.shouldFailoverOnNoData();
                    }
                    if (shouldFail) {
                        console.error(`[${this.config.label}] No data received for ${elapsed}ms — triggering failover`);
                        this.stopHeartbeat();
                        const currentUrl = this.getCurrentUrl();
                        this.recordEndpointFailure(currentUrl);
                        const resumeFrom = Math.max(this.lastHeight - 3, 0);
                        void this.reconnect(resumeFrom);
                    }
                }
            })();
        }, checkInterval);

        // Start connection stability check
        this.startStabilityMonitoring();
        // Start hard watchdog for status spam (forces switch if no append within 2 minutes)
        this.startSpamWatchdog();
    }

    private startSpamWatchdog(): void {
        if (this.spamSwitchTimer) {
            clearTimeout(this.spamSwitchTimer);
        }
        this.spamSwitchTimer = setTimeout(() => {
            if (!this.firstDataReceived) {
                console.error(
                    `[${this.config.label}] No block APPEND received for ${this.THRASH_MAX_DURATION_MS / 1000}s — forcing endpoint switch`,
                );
                this.stopHeartbeat();
                const currentUrl = this.getCurrentUrl();
                this.recordEndpointFailure(currentUrl);
                const resumeFrom = Math.max(this.lastHeight - 3, 0);
                void this.reconnect(resumeFrom);
            }
        }, this.THRASH_MAX_DURATION_MS);
    }

    private startStabilityMonitoring(): void {
        const currentUrl = this.getCurrentUrl();

        // Failover is triggered by:
        // 1. Heartbeat timeout (120s no data received)
        // 2. Connection errors during start/reconnect
        // Status changes (STOPPED/CONNECTING/CONNECTED) are NORMAL gRPC behavior
        this.stabilityCheckTimeout = setTimeout(() => {
            const timeSinceStart = Date.now() - this.connectionStartTime;
            console.info(`[${this.config.label}] Connection stable after ${timeSinceStart}ms (waiting for data)`);
        }, this.CONNECTION_STABILITY_WINDOW_MS);

        // Subscribe to status changes to detect rapid thrashing
        if (this.listener && typeof this.listener.onStatusChange === 'function') {
            this.statusUnsubscribe = this.listener.onStatusChange((status: string) => {
                const now = Date.now();
                this.statusChanges.push(now);
                // Keep only events within the window
                const cutoff = now - this.THRASH_WINDOW_MS;
                this.statusChanges = this.statusChanges.filter((t) => t >= cutoff);

                // If the channel stops and we haven't received an APPEND yet (or for a long time), fail over immediately
                if (status === 'STOPPED') {
                    const elapsedSinceData = Date.now() - this.lastDataReceived;
                    if (!this.firstDataReceived || elapsedSinceData > this.FIRST_DATA_TIMEOUT_MS) {
                        console.error(
                            `[${this.config.label}] Status STOPPED with ${
                                !this.firstDataReceived
                                    ? 'no block APPEND received'
                                    : `no data for ${elapsedSinceData}ms`
                            } — failing over`,
                        );
                        this.stopHeartbeat();
                        const resumeFrom = Math.max(this.lastHeight - 3, 0);
                        this.recordEndpointFailure(this.getCurrentUrl());
                        void this.reconnect(resumeFrom);
                        return;
                    }
                }

                // Track long-running status spam and trigger failover after 2 minutes
                if (status === 'STOPPED') {
                    if (this.thrashStartAt == null) this.thrashStartAt = now;
                } else if ((status === 'CONNECTING' || status === 'CONNECTED') && this.thrashStartAt != null) {
                    // keep thrash running
                }
                if (this.thrashStartAt != null && now - this.thrashStartAt >= this.THRASH_MAX_DURATION_MS) {
                    console.error(
                        `[${this.config.label}] Status spam persisted > ${this.THRASH_MAX_DURATION_MS / 1000}s — forcing endpoint switch`,
                    );
                    this.stopHeartbeat();
                    const resumeFrom = Math.max(this.lastHeight - 3, 0);
                    this.recordEndpointFailure(this.getCurrentUrl());
                    void this.reconnect(resumeFrom);
                    return;
                }

                if (this.statusChanges.length >= this.MAX_STATUS_CHANGES && !this.isReconnecting) {
                    console.error(
                        `[${this.config.label}] Rapid status changes detected (${this.statusChanges.length} in ${this.THRASH_WINDOW_MS}ms) — failing over`,
                    );
                    this.stopHeartbeat();
                    const resumeFrom = Math.max(this.lastHeight - 3, 0);
                    this.recordEndpointFailure(this.getCurrentUrl());
                    void this.reconnect(resumeFrom);
                }
            });
        }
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
                    if (!err?.message?.includes('Channel has been shut down')) {
                        console.warn(`[${this.config.label}] Error stopping old listener:`, err);
                    }
                }
                this.listener = null;

                // Wait for gRPC channel to fully shut down before creating new connection
                await new Promise((r) => setTimeout(r, 500));
            }

            // Attempt new connection
            this.firstDataReceived = false;
            console.info(`[${this.config.label}] Starting new connection to ${url} from height ${from}...`);

            try {
                this.listener = await this.startConnection(url, from);
            } catch (connErr: any) {
                if (connErr?.message?.includes('Channel has been shut down')) {
                    console.warn(
                        `[${this.config.label}] Channel shutdown error during connection, retrying after delay...`,
                    );
                    await new Promise((r) => setTimeout(r, 1000));
                    this.listener = await this.startConnection(url, from);
                } else {
                    throw connErr;
                }
            }
            this.reconnectAttempts = 0;
            console.info(
                `[${this.config.label}] Reconnected successfully to ${url} from height ${from}, listener created and started`,
            );
            console.info(
                `[${this.config.label}] Listener status: ${this.listener?.getStatus ? this.listener.getStatus() : 'N/A'}`,
            );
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
        console.info(`[${this.config.label}] Creating new stream connection from height ${from}`);
        let callbackInvocationCount = 0;
        const connectionStartTime = Date.now();
        let silentStreamTimer: NodeJS.Timeout | null = null;

        const wrappedOnData = async (value: BlockchainUpdated) => {
            callbackInvocationCount++;

            // Clear silent stream timer on first callback
            if (silentStreamTimer && callbackInvocationCount === 1) {
                clearTimeout(silentStreamTimer);
                silentStreamTimer = null;
                console.info(`[${this.config.label}] Stream is delivering data - silent failure timer cancelled`);
            }

            if (value.update !== 'append') {
                console.log(
                    `[${this.config.label}] Received non-append update: ${value.update} @${value.height} (callback #${callbackInvocationCount})`,
                );
            } else {
                // Log first few appends after connection to confirm stream is working
                if (callbackInvocationCount <= 5 || callbackInvocationCount % 100 === 0) {
                    const elapsedSinceConnection = Date.now() - connectionStartTime;
                    console.info(
                        `[${this.config.label}] onData callback #${callbackInvocationCount}: APPEND @${value.height} (${elapsedSinceConnection}ms since connection)`,
                    );
                }
            }

            // Consider endpoint "healthy" only after receiving a real block append
            if (value.update === 'append') {
                this.lastDataReceived = Date.now();
                if (!this.firstDataReceived) {
                    console.info(
                        `[${this.config.label}] First APPEND received @${value.height} after connection (${Date.now() - connectionStartTime}ms)`,
                    );
                    this.firstDataReceived = true;
                    this.recordEndpointSuccess(url);
                }
                this.lastHeight = value.height;
                // Reset thrash tracking on real data
                this.thrashStartAt = null;
                if (this.spamSwitchTimer) {
                    clearTimeout(this.spamSwitchTimer);
                    this.spamSwitchTimer = null;
                }
                // Reschedule watchdog so future stalls also force a switch
                this.startSpamWatchdog();
            }

            try {
                await this.config.onData(value);
            } catch (error) {
                console.error(`[${this.config.label}] Error processing data @${value.height}:`, error);
            }
        };

        const streamPromise = BlockchainUpdates.builder()
            .label(this.config.label)
            .buAddress(url)
            .logLevel(this.config.logLevel)
            .logFormat(this.config.logFormat)
            .onData(wrappedOnData)
            .from(from)
            .build()
            .start();

        // Monitor if the stream actually starts calling onData within reasonable time if not, force a reconnection to different endpoint
        silentStreamTimer = setTimeout(() => {
            if (callbackInvocationCount === 0 && !this.isReconnecting) {
                console.error(
                    `[${this.config.label}] SILENT STREAM FAILURE DETECTED: Stream connected but onData never called after 30s`,
                );

                this.stopHeartbeat();

                // Record endpoint failure and trigger reconnect
                this.recordEndpointFailure(url);
                const resumeFrom = Math.max(this.lastHeight - 3, 0);
                void this.reconnect(resumeFrom);
            }
        }, 30000);

        return streamPromise;
    }

    async start(from: number): Promise<IUpdatesListener> {
        const url = this.getCurrentUrl();
        console.info(`[${this.config.label}] Starting connection to ${url} from height ${from}`);

        this.lastHeight = from;
        this.lastDataReceived = Date.now();
        this.firstDataReceived = false;

        // Kick off connection and start heartbeat immediately (do not wait for listener)
        const connectionPromise = this.startConnection(url, from);
        this.startHeartbeat();

        try {
            this.listener = await connectionPromise;
            // Ensure status monitoring is attached now that listener is ready
            if (!this.statusUnsubscribe) {
                this.startStabilityMonitoring();
            }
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
