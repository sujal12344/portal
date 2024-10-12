import ducksRepository from '../../repositories/ducks';
import { AchievementsPermissions, LocalCacheAnimal } from '../../types';
import AnimalsAchievementsProcessor from './AnimalsAchievementsProcessor';

const ducksAchievementsPermission: AchievementsPermissions = {
    first: true,
    total100: true,
    xmasrage: true,
    valentine: true,
    hween: true,
    grownup: true,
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
};
class DucksAchievementsProcessor extends AnimalsAchievementsProcessor {
    private static _instance: DucksAchievementsProcessor;
    achievementsPermissison = ducksAchievementsPermission;
    repository = ducksRepository;
    FINISHED_GENES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'K', 'L', 'Z'];
    COLORS = ['R', 'G', 'B', 'Y'];

    private constructor() {
        super();
        this.initializeAnimalsCountByColor();
    }

    protected initializeAnimalsCountByColor() {
        this.COLORS.forEach((color) => {
            this.animalsCountByColor.set(color, 0);
        });
    }

    static getInstance(): DucksAchievementsProcessor {
        if (!DucksAchievementsProcessor._instance) {
            DucksAchievementsProcessor._instance = new DucksAchievementsProcessor();
        }
        return DucksAchievementsProcessor._instance;
    }

    protected getColors(): string[] {
        return this.COLORS;
    }
}

export default DucksAchievementsProcessor;
