import mutantsRepository from '../../repositories/mutants';
import { AchievementsPermissions } from '../../types';
import AnimalsAchievementsProcessor from './AnimalsAchievementsProcessor';

const mutantsAchievementsPermission: AchievementsPermissions = {
    first: true,
    total100: true,
    xmasrage: true,
    xmas: true,
    valentine: true,
    hween: true,
    grownup: false,
    onestep: true,
    color100: true,
    pioneer: false,
    lasttrain: false,
    waves1000: true,
    guard: true,
    destroyer: true,
    genotype1: false,
    generation1: false,
    multigen: false,
    millesimal: true,
    easter: true,
};
class MutantsAchievementsProcessor extends AnimalsAchievementsProcessor {
    private static _instance: MutantsAchievementsProcessor;
    achievementsPermissison = mutantsAchievementsPermission;
    repository = mutantsRepository;
    FINISHED_GENES = [];
    COLORS = ['A', 'B', 'C', 'D', 'G'];

    private constructor() {
        super();
        this.initializeAnimalsCountByColor();
    }

    protected initializeAnimalsCountByColor() {
        this.COLORS.forEach((color) => {
            this.animalsCountByColor.set(color, 0);
        });
    }

    static getInstance(): MutantsAchievementsProcessor {
        if (!MutantsAchievementsProcessor._instance) {
            MutantsAchievementsProcessor._instance = new MutantsAchievementsProcessor();
        }
        return MutantsAchievementsProcessor._instance;
    }

    // Don't need a super for setup yet because don't have any assetId to ignore.
}

export default MutantsAchievementsProcessor;
