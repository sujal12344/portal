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

    addMany(assetId: string, achievements: string[]) {
        if (achievements.length > 0) {
            this.record.set(assetId, [...(this.record.get(assetId) ?? []), ...achievements]);
        }
    }

    async insert() {
        // insert new achievements but keep the previous ones
        for (const [assetId, achievements] of this.record.entries()) {
            if (achievements.length > 0) {
                await this.repository.addAchievements(assetId, achievements);
            }
        }
    }

    async update() {
        const operations = [];
        for (const [assetId, achievements] of this.record.entries()) {
            operations.push({
                updateOne: {
                    filter: { assetId },
                    update: { $set: { achievements } },
                },
            });
        }
        await this.repository.bulkWriteAchievements(operations);
    }
}

export default AchievementsUpdater;
