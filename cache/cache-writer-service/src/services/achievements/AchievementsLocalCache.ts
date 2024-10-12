import type { LocalCacheAnimal } from '../../types';
import { last } from '../../utils/lists';

class AchievementsLocalCache {
    private list: string[] = [];
    private map = new Map<string, LocalCacheAnimal>();

    getAll(): LocalCacheAnimal[] {
        return [...this.map.values()];
    }

    getLast(): LocalCacheAnimal | null {
        return this.map.get(last(this.list)) ?? null;
    }

    get(assetId: duckId): LocalCacheAnimal | null {
        return this.map.get(assetId) ?? null;
    }

    has(assetId: duckId): boolean {
        return this.map.has(assetId);
    }

    add(...ducks: LocalCacheAnimal[]): void {
        ducks.forEach((duck) => {
            this.list.push(duck.assetId);
            this.map.set(duck.assetId, duck);
        });
    }
}

export default AchievementsLocalCache;
