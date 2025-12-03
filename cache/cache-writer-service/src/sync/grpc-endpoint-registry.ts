type Health = {
    consecutiveFailures: number;
    blacklistedUntil: number;
};

class GrpcEndpointRegistry {
    private health: Map<string, Health> = new Map();

    recordFailure(url: string, cooldownMs: number, threshold: number = 2): void {
        const h = this.health.get(url) || { consecutiveFailures: 0, blacklistedUntil: 0 };
        h.consecutiveFailures += 1;
        if (h.consecutiveFailures >= threshold) {
            h.blacklistedUntil = Date.now() + cooldownMs;
        }
        this.health.set(url, h);
    }

    recordSuccess(url: string): void {
        const h = this.health.get(url) || { consecutiveFailures: 0, blacklistedUntil: 0 };
        h.consecutiveFailures = 0;
        h.blacklistedUntil = 0;
        this.health.set(url, h);
    }

    isBlacklisted(url: string): boolean {
        const h = this.health.get(url);
        return !!h && h.blacklistedUntil > Date.now();
    }

    get(url: string): Health | undefined {
        return this.health.get(url);
    }

    clearAll(): void {
        this.health.forEach((h) => (h.blacklistedUntil = 0));
    }
}

export const grpcEndpointRegistry = new GrpcEndpointRegistry();
