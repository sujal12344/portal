import DucksAchievementsProcessor from './DucksAchievementsProcessor';

describe('DucksAchievementsProcessor', () => {
    let ducksAchievementsProcessor: DucksAchievementsProcessor;

    beforeEach(() => {
        ducksAchievementsProcessor = DucksAchievementsProcessor.getInstance();
    });

    it('should return the same instance', () => {
        const instance1 = DucksAchievementsProcessor.getInstance();
        const instance2 = DucksAchievementsProcessor.getInstance();
        expect(instance1).toBe(instance2);
        expect(instance1.COLORS).toEqual(['R', 'G', 'B', 'Y']);
        expect(instance1.FINISHED_GENES).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'K', 'L']);
    });
});
