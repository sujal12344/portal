import axios from 'axios';

import type { AuthSignature } from '$shared/types';
import { getAddress } from '$shared/domain/constants';
import { authParams } from '$shared/domain/auth';
import { headersJson } from '$shared/constants';
import { urlString } from '$shared/utils';

import type { ActivatedSkill, ActivatedSkills, SkillId, UserInfo } from '$/types/hunt';
import { API_URL, NODE_URL, HUNT_SERVICE_URL } from '$/constants';

import helperService from '../helper';

const SKILL_TREE_ADDRESS = getAddress('SKILL_TREE_DAPP');

export class UserService {
    readonly USER_PATH = `${API_URL}/hunt/v1/users`;

    readonly USER_HUNT_PATH = `${HUNT_SERVICE_URL}/api/v1/users`;

    getDefaultUserInfo(address: string): UserInfo {
        return {
            address,
            level: 0,
            paidLevel: 0,
            experience: 0,
            socials: [],
        };
    }

    async updateQuantityOfEggs(address: string, quantity: number): Promise<void> {
        try {
            console.log('AQI');
            const response = await axios.post(
                'http://localhost:9001/api/v1/users/3P44yqcpfhPF2iC1nptm2ZJCTaN7VYhz9og/eggs',
                {
                    quantity,
                },
                headersJson,
            );
            // const response = await axios.post('http://localhost:9001/api/v1/users/3P44yqcpfhPF2iC1nptm2ZJCTaN7VYhz9og/eggs', { eggs: quantity });
            console.log(response);
        } catch (error) {
            console.log('ERROR', error);
        }
    }

    async getUserInfo(address: string): Promise<UserInfo> {
        const { data } = await axios.get<UserInfo>(`${this.USER_PATH}/${address}`);

        return data;
    }

    async getActivatedSkills(address: string): Promise<ActivatedSkills> {
        const { data } = await axios.get<ActivatedSkills>(`${this.USER_PATH}/${address}/skills`);

        return data;
    }

    async activateSkill(address: string, skillId: SkillId, authSignature: AuthSignature): Promise<ActivatedSkill[]> {
        const { data } = await helperService.http.post<ActivatedSkill[]>(
            urlString(`${this.USER_PATH}/${address}/skills`, authParams(authSignature)),
            { skillId },
        );

        return data;
    }

    async levelUpMath(futureLevel: number): Promise<number> {
        const response = await axios.post(
            `${NODE_URL}/utils/script/evaluate/${SKILL_TREE_ADDRESS}`,
            {
                expr: `levelUpMath(${futureLevel})`,
            },
            headersJson,
        );
        // eslint-disable-next-line no-underscore-dangle
        return response.data.result.value._2.value;
    }

    async resetSkillsMath(currentLevel: number, resetTimes: number): Promise<number> {
        const response = await axios.post(
            `${NODE_URL}/utils/script/evaluate/${SKILL_TREE_ADDRESS}`,
            {
                expr: `resetSkillsMath(${currentLevel},${resetTimes})`,
            },
            headersJson,
        );
        // eslint-disable-next-line no-underscore-dangle
        return response.data.result.value._2.value;
    }
}

export default new UserService();
