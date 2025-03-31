import caninesRepository from '../../repositories/canine';
import { AchievementsPermissions } from '../../types';
import AnimalsAchievementsProcessor from './AnimalsAchievementsProcessor';

const caninesAchievementsPermission: AchievementsPermissions = {
    first: true,
    total100: true,
    xmasrage: false,
    xmas: true,
    valentine: false,
    hween: true,
    grownup: false,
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
    easter: true,
};
class CaninesAchievementsProcessor extends AnimalsAchievementsProcessor {
    private static _instance: CaninesAchievementsProcessor;
    achievementsPermissison = caninesAchievementsPermission;
    repository = caninesRepository;
    FINISHED_GENES = ['A', 'B'];
    COLORS = ['C', 'D', 'E', 'F'];

    private constructor() {
        super();
        this.initializeAnimalsCountByColor();
    }

    protected initializeAnimalsCountByColor() {
        this.COLORS.forEach((color) => {
            this.animalsCountByColor.set(color, 0);
        });
    }

    static getInstance(): CaninesAchievementsProcessor {
        if (!CaninesAchievementsProcessor._instance) {
            CaninesAchievementsProcessor._instance = new CaninesAchievementsProcessor();
        }
        return CaninesAchievementsProcessor._instance;
    }

    // Don't need a super for setup yet because don't have any assetId to ignore.
}

export default CaninesAchievementsProcessor;
