import type { IHuntSkill } from '../config/types';
import HuntSkillModel from '../database/models/hunt-skills';

export const huntSkillsRepository = {
    getAll: async (): Promise<IHuntSkill[]> => {
        return HuntSkillModel.find({}).lean().exec();
    },

    getFirstSkills: async (): Promise<IHuntSkill[]> => {
        return HuntSkillModel.find({ enabled: true }).lean().exec();
    },
};

export default huntSkillsRepository;
