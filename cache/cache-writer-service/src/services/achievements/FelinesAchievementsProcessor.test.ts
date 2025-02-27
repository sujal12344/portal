import exp from 'constants';
import FelinesAchievementsProcessor from './FelinesAchievementsProcessor';

describe('FelinesAchievementsProcessor', () => {
    let felinesAchievementsProcessor: FelinesAchievementsProcessor;

    beforeEach(() => {
        felinesAchievementsProcessor = FelinesAchievementsProcessor.getInstance();
    });

    it('should return the same instance', () => {
        const instance1 = FelinesAchievementsProcessor.getInstance();
        const instance2 = FelinesAchievementsProcessor.getInstance();
        expect(instance1).toBe(instance2);
        expect(instance1.COLORS).toEqual(['A', 'B', 'C', 'D']);
        expect(instance1.FINISHED_GENES).toEqual([]);
    });
});
