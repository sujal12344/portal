import type { IHuntSkill } from '../config/types';
import userRepository from '../repository/user';
import huntConfigsService from '../services/hunt-configs';
import { unique } from '../utils';

class UserSkillsStorage {
    protected skillMap: Record<string, IHuntSkill> = {};
    protected skillsByAddress = new Map<string, string[]>();
    protected resetTimesByAddress = new Map<string, number>();

    async init(): Promise<void> {
        const [users, skillMap] = await Promise.all([userRepository.getAll(), huntConfigsService.getSkillMap()]);

        this.skillMap = skillMap;
        for (const user of users) {
            this.skillsByAddress.set(user.address, user.activatedSkills);
            this.resetTimesByAddress.set(user.address, user.resetTimes);
        }
    }

    add(address: string, skill: string): string[] {
        const skills = unique([...this.get(address), skill]);
        this.skillsByAddress.set(address, skills);

        return skills;
    }

    reset(address: string) {
        this.skillsByAddress.set(address, []);
        this.resetTimesByAddress.set(address, this.resetTimes(address) + 1);
    }

    resetTimes(address: string): number {
        return this.resetTimesByAddress.get(address) ?? 0;
    }

    get(address: string): string[] {
        return this.skillsByAddress.get(address) ?? [];
    }

    getUserSkills(address: string): IHuntSkill[] {
        return this.get(address).map((id) => this.skillMap[id]);
    }
}

const userSkillsStorage = new UserSkillsStorage();

export default userSkillsStorage;
