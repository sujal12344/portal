import bullsRepository from '../../repositories/bulls';
import { AchievementsPermissions } from '../../types';
import AnimalsAchievementsProcessor from './AnimalsAchievementsProcessor';

const bullsAchievementsPermission: AchievementsPermissions = {
    first: true,
    total100: true,
    xmas: true,
    onestep: true,
    color100: true,
    pioneer: true,
    lasttrain: true,
    waves1000: true,
    guard: true,
    destroyer: true,
    genotype1: true,
    generation1: true,
    multigen: true,
    millesimal: true,
    hween: true,
    valentine: false,
    grownup: false,
    xmasrage: false,
    easter: true,
};
class BullsAchievementsProcessor extends AnimalsAchievementsProcessor {
    private static _instance: BullsAchievementsProcessor;
    achievementsPermissison = bullsAchievementsPermission;
    repository = bullsRepository;
    FINISHED_GENES = [];
    COLORS = ['A', 'B', 'C', 'D'];

    private constructor() {
        super();
        this.initializeAnimalsCountByColor();
    }

    protected initializeAnimalsCountByColor() {
        this.COLORS.forEach((color) => {
            this.animalsCountByColor.set(color, 0);
        });
    }

    static getInstance(): BullsAchievementsProcessor {
        if (!BullsAchievementsProcessor._instance) {
            BullsAchievementsProcessor._instance = new BullsAchievementsProcessor();
        }
        return BullsAchievementsProcessor._instance;
    }

    // Don't need a super for setup yet because don't have any assetId to ignore.
}

export default BullsAchievementsProcessor;
