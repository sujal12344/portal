import type { IHuntSkill, SkillId } from '../config/types';
import { generateLevels } from '../domain/level';
import withCache from '../domain/withCache';
import huntSkillsRepository from '../repository/hunt-skills';

const getConfigs = withCache(
    async (): Promise<{
        skillTree: IHuntSkill[];
        levels: Array<{ level: number; levelExperience: number; totalExperience: number }>;
    }> => {
        const skillTree = await huntSkillsRepository.getAll();

        return {
            skillTree,
            levels: generateLevels(),
        };
    },
    0,
);

const getSkillMap = withCache(async (): Promise<Record<SkillId, IHuntSkill>> => {
    const skillTree = await huntSkillsRepository.getAll();

    return skillTree.reduce((map, item) => ({ ...map, [item.id]: item }), {});
}, 0);

const huntConfigsService = {
    getConfigs,
    getSkillMap,
};

export default huntConfigsService;
