import turtlesRepository from '../../repositories/turtles';
import { AchievementsPermissions } from '../../types';
import AnimalsAchievementsProcessor from './AnimalsAchievementsProcessor';

const turtlesAchievementsPermission: AchievementsPermissions = {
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
    destroyer: false,
    genotype1: true,
    generation1: true,
    multigen: true,
    millesimal: true,
    easter: true,
};
class TurtlesAchievementsProcessor extends AnimalsAchievementsProcessor {
    private static _instance: TurtlesAchievementsProcessor;
    achievementsPermissison = turtlesAchievementsPermission;
    repository = turtlesRepository;
    FINISHED_GENES = ['A', 'B', 'C', 'D'];
    COLORS = ['R', 'G', 'D', 'S'];

    static getInstance(): TurtlesAchievementsProcessor {
        if (!TurtlesAchievementsProcessor._instance) {
            TurtlesAchievementsProcessor._instance = new TurtlesAchievementsProcessor();
        }
        return TurtlesAchievementsProcessor._instance;
    }

    private constructor() {
        super();
        this.initializeAnimalsCountByColor();
    }

    protected initializeAnimalsCountByColor() {
        this.COLORS.forEach((color) => {
            this.animalsCountByColor.set(color, 0);
        });
    }
}

export default TurtlesAchievementsProcessor;
