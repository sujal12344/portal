import ducksRepository from '../../repositories/ducks';

class AchievementsUpdater {
    private record = new Map<string, string[]>();

    add(assetId: string, ...achievements: string[]) {
        this.record.set(assetId, [...(this.record.get(assetId) ?? []), ...achievements]);
    }

    async update() {
        for (const [assetId, achievements] of this.record.entries()) {
            if (achievements.length > 0) {
                await ducksRepository.addAchievements(assetId, achievements);
            }
        }
    }
}

export default AchievementsUpdater;
