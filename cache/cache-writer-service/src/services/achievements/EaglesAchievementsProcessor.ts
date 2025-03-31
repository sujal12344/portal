import eaglesRepository from '../../repositories/eagles';
import { AchievementsPermissions } from '../../types';
import AnimalsAchievementsProcessor from './AnimalsAchievementsProcessor';

const eaglesAchievementsPermission: AchievementsPermissions = {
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
class EaglesAchievementsProcessor extends AnimalsAchievementsProcessor {
    private static _instance: EaglesAchievementsProcessor;
    achievementsPermissison = eaglesAchievementsPermission;
    repository = eaglesRepository;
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

    static getInstance(): EaglesAchievementsProcessor {
        if (!EaglesAchievementsProcessor._instance) {
            EaglesAchievementsProcessor._instance = new EaglesAchievementsProcessor();
        }
        return EaglesAchievementsProcessor._instance;
    }

    // Don't need a super for setup yet because don't have any assetId to ignore.
}

export default EaglesAchievementsProcessor;
