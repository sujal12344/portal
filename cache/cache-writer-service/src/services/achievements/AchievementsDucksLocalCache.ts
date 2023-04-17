import type { LocalCacheDuck } from '../../types';
import { last } from '../../utils/lists';

class AchievementsDucksLocalCache {
    private list: string[] = [];
    private map = new Map<string, LocalCacheDuck>();

    getAll(): LocalCacheDuck[] {
        return [...this.map.values()];
    }

    getLast(): LocalCacheDuck | null {
        return this.map.get(last(this.list)) ?? null;
    }

    get(assetId: duckId): LocalCacheDuck | null {
        return this.map.get(assetId) ?? null;
    }

    has(assetId: duckId): boolean {
        return this.map.has(assetId);
    }

    add(...ducks: LocalCacheDuck[]): void {
        ducks.forEach((duck) => {
            this.list.push(duck.assetId);
            this.map.set(duck.assetId, duck);
        });
    }
}

export default AchievementsDucksLocalCache;
