import felinesRepository from '../../repositories/feline';
import { AchievementsPermissions } from '../../types';
import AnimalsAchievementsProcessor from './AnimalsAchievementsProcessor';

const felinesAchievementsPermission: AchievementsPermissions = {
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
class FelinesAchievementsProcessor extends AnimalsAchievementsProcessor {
    private static _instance: FelinesAchievementsProcessor;
    achievementsPermissison = felinesAchievementsPermission;
    repository = felinesRepository;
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

    static getInstance(): FelinesAchievementsProcessor {
        if (!FelinesAchievementsProcessor._instance) {
            FelinesAchievementsProcessor._instance = new FelinesAchievementsProcessor();
        }
        return FelinesAchievementsProcessor._instance;
    }

    // Don't need a super for setup yet because don't have any assetId to ignore.
}

export default FelinesAchievementsProcessor;
