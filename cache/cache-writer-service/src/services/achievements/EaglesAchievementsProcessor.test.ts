import EaglesAchievementsProcessor from './EaglesAchievementsProcessor';

describe('EaglesAchievementsProcessor', () => {
    let eaglesAchievementsProcessor: EaglesAchievementsProcessor;

    beforeEach(() => {
        eaglesAchievementsProcessor = EaglesAchievementsProcessor.getInstance();
    });

    it('should return the same instance', () => {
        const instance1 = EaglesAchievementsProcessor.getInstance();
        const instance2 = EaglesAchievementsProcessor.getInstance();
        expect(instance1).toBe(instance2);
        expect(instance1.COLORS).toEqual(['A', 'B', 'C', 'D']);
        expect(instance1.FINISHED_GENES).toEqual([]);
    });
});
