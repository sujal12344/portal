import ducksRepository from '../../repositories/ducks';
import { AnimalsRepository } from '../../types';

class AchievementsUpdater {
    private record = new Map<string, string[]>();
    private repository;

    constructor(repository: AnimalsRepository) {
        this.repository = repository;
    }

    add(assetId: string, ...achievements: string[]) {
        this.record.set(assetId, [...(this.record.get(assetId) ?? []), ...achievements]);
    }

    async update() {
        for (const [assetId, achievements] of this.record.entries()) {
            if (achievements.length > 0) {
                await this.repository.addAchievements(assetId, achievements);
            }
        }
    }
}

export default AchievementsUpdater;
