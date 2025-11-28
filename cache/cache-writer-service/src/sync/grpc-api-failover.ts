import { AccountsApi, type IDataStateApi, type LogLevel } from 'waves-grpc-services-client';
import { withDate } from '../services/logger/log-formatter';
import { sendMessage } from '../services/telegram';

type EndpointHealth = {
    url: string;
    consecutiveFailures: number;
    blacklistedUntil: number;
    totalRequests: number;
    successfulRequests: number;
};

export interface ApiFailoverConfig {
    label: string;
    urls: string[];
    logLevel: LogLevel;
    logFormat: typeof withDate;
    requestTimeoutMs?: number;
    endpointCooldownMs?: number;
    maxAttempts?: number;
}

export class AccountsApiFailover {
    private readonly label: string;
    private readonly urls: string[];
    private readonly logLevel: LogLevel;
    private readonly logFormat: typeof withDate;
    private readonly requestTimeoutMs: number;
    private readonly endpointCooldownMs: number;
    private readonly maxAttempts: number;

    private currentUrlIndex = 0;
    private endpointHealth: Map<string, EndpointHealth> = new Map();

    constructor(cfg: ApiFailoverConfig) {
        this.label = cfg.label;
        this.urls = cfg.urls;
        this.logLevel = cfg.logLevel;
        this.logFormat = cfg.logFormat;
        this.requestTimeoutMs = cfg.requestTimeoutMs ?? 10000;
        this.endpointCooldownMs = cfg.endpointCooldownMs ?? 5 * 60 * 1000;
        this.maxAttempts = cfg.maxAttempts ?? Math.max(2, this.urls.length * 2);

        if (!this.urls || this.urls.length === 0) {
            throw new Error(`[${this.label}] No gRPC URLs provided for AccountsApiFailover`);
        }

        this.urls.forEach((url) =>
            this.endpointHealth.set(url, {
                url,
                consecutiveFailures: 0,
                blacklistedUntil: 0,
                totalRequests: 0,
                successfulRequests: 0,
            }),
        );

        console.info(`[${this.label}] AccountsApiFailover initialized with ${this.urls.join(', ')}`);
    }

    private getCurrentUrl(): string {
        return this.urls[this.currentUrlIndex];
    }

    private moveToNextUrl(): string {
        const oldUrl = this.getCurrentUrl();
        const now = Date.now();
        const startIndex = this.currentUrlIndex;
        let attempts = 0;

        while (attempts < this.urls.length) {
            this.currentUrlIndex = (this.currentUrlIndex + 1) % this.urls.length;
            const newUrl = this.getCurrentUrl();
            const health = this.endpointHealth.get(newUrl)!;
            if (health.blacklistedUntil > now) {
                attempts++;
                continue;
            }
            console.info(`[${this.label}] Switching Accounts endpoint: ${oldUrl} → ${newUrl}`);
            return newUrl;
        }

        this.endpointHealth.forEach((h) => (h.blacklistedUntil = 0));
        this.currentUrlIndex = (startIndex + 1) % this.urls.length;
        const newUrl = this.getCurrentUrl();
        console.warn(`[${this.label}] All Accounts endpoints were blacklisted, clearing cooldowns. Using ${newUrl}`);
        return newUrl;
    }

    private recordSuccess(url: string): void {
        const health = this.endpointHealth.get(url);
        if (!health) return;
        health.consecutiveFailures = 0;
        health.successfulRequests++;
        health.totalRequests++;
        health.blacklistedUntil = 0;
    }

    private recordFailure(url: string): void {
        const health = this.endpointHealth.get(url);
        if (!health) return;
        health.consecutiveFailures++;
        health.totalRequests++;
        if (health.consecutiveFailures >= 2) {
            health.blacklistedUntil = Date.now() + this.endpointCooldownMs;
        }
    }

    private buildClient(url: string): AccountsApi {
        return new AccountsApi({ grpcUri: url, log: { level: this.logLevel, format: this.logFormat } });
    }

    private withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
        return new Promise<T>((resolve, reject) => {
            const t = setTimeout(() => reject(new Error(`AccountsApi request timeout after ${ms}ms`)), ms);
            p.then((v) => {
                clearTimeout(t);
                resolve(v);
            }).catch((e) => {
                clearTimeout(t);
                reject(e);
            });
        });
    }

    async fetchState(address: string): ReturnType<IDataStateApi['fetchState']> {
        let attempts = 0;
        let lastError: any = null;

        while (attempts < this.maxAttempts) {
            const url = this.getCurrentUrl();
            const client = this.buildClient(url);
            attempts++;
            try {
                const res = await this.withTimeout(client.fetchState(address), this.requestTimeoutMs);
                this.recordSuccess(url);
                return res as any;
            } catch (e: any) {
                lastError = e;
                this.recordFailure(url);
                this.moveToNextUrl();
                const delay = Math.min(1000 * Math.pow(2, attempts - 1), 5000);
                await new Promise((r) => setTimeout(r, delay));
            }
        }

        throw new Error(
            `[${this.label}] AccountsApi failover exhausted after ${attempts} attempts. Last error: ${lastError?.message || lastError}`,
        );
    }
}
