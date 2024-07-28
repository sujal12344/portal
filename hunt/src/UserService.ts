import { base58Encode } from '@waves/ts-lib-crypto';
import dayjs from 'dayjs';
import type { TransactionMetadata } from 'waves-grpc-services-client';

import type { SkillId, SkillValues, ILeaderboardItem, ISocialNetwork, ILeaderboardParams, IUser } from './config/types';
import { configService } from './config/ConfigService';
import userRepository from './repository/user';
import goldenEggRepository from './repository/golden-eggs';
import { SkillType } from './config/types';
import { getUpgradePoints, getActualLevel } from './domain/level';
import { getEnabledSkills } from './domain/skills';
import { DEFAULT_SKILL_VALUES } from './constants';
import huntSkillsRepository from './repository/hunt-skills';
import huntConfigsService from './services/hunt-configs';
import { RequestException } from './structures/exceptions';
import { log } from './utils';
import appConfigService from './AppConfigService';
import userSkillsStorage from './local-storages/user-skills';
import apiService from './ApiService';
import gameParamsServices from './services/game-params';
import { HuntDuckDetails } from './types';
import ducksStorage from './local-storages/ducks';
import wearableContractDataStorage from './contracts-storages/wearable';
import userLocationsRepository from './repository/user-locations';

const HUNT_DAPP_ADDRESS = configService.getValue('HUNT_DAPP');

export class UserService {
    async getStealChance(address: string): Promise<number> {
        const userDucks = ducksStorage.getOwnedByUser(address);
        const bonusses = await wearableContractDataStorage.getTotalBonusFromPets(userDucks);
        const baseChance = this.getSkillSummary(address, SkillType.Stealing);
        log('[STEAL CHANCE]', bonusses.additionalSteal, baseChance);
        return bonusses.additionalSteal + baseChance;
    }

    getMagnetismDistance(address: string): number {
        return this.getSkillSummary(address, SkillType.Matnetism);
    }

    getHatchingValue(address: string): number {
        return this.getSkillSummary(address, SkillType.Hatching);
    }

    async getUserInfo(address: string) {
        const user = await userRepository.findUser(address);
        const experience = await userRepository.getExperience(address);

        return {
            address,
            level: getActualLevel(user?.level ?? 0, experience),
            paidLevel: user?.level ?? 0,
            experience,
            socials: user?.socials ?? [],
            quantityOfEggs: user?.quantityOfEggs ?? 0,
        };
    }

    async getLeaderboard(params: ILeaderboardParams): Promise<ILeaderboardItem[]> {
        return await goldenEggRepository.getLeaderboard(params);
    }

    async getUpgradePoints(address: string) {
        const user = await userRepository.findUser(address);
        const experience = await userRepository.getExperience(address);

        return getUpgradePoints(user, experience);
    }

    getActivatedSkills(address: string) {
        const skills = userSkillsStorage.getUserSkills(address);

        const stats: SkillValues = skills.reduce(
            (skillStats, activatedSkill) => {
                skillStats[activatedSkill.skill] += activatedSkill.bonus;
                return skillStats;
            },
            { ...DEFAULT_SKILL_VALUES },
        );

        return {
            skills,
            stats,
            resetTimes: userSkillsStorage.resetTimes(address),
        };
    }

    async createAppUser(address: string, deviceId: string): Promise<IUser | undefined> {
        return userRepository.createAppUser(address, deviceId);
    }

    async activateSkill(address: string, id: SkillId): Promise<string[]> {
        const user = await userRepository.findUser(address);
        const experience = await userRepository.getExperience(address);
        const upgradePoints = getUpgradePoints(user, experience);

        if (upgradePoints === 0) {
            throw new RequestException('Bad Request', "You don't have enough upgrade points to pick this skill");
        }

        if (user.activatedSkills.includes(id)) {
            throw new RequestException('Bad Request', 'The skill is already activated');
        }

        const firstSkills = await huntSkillsRepository.getFirstSkills();
        const skillMap = await huntConfigsService.getSkillMap();
        const skills = user.activatedSkills.map((skillId) => skillMap[skillId]);
        const enabledSkills = getEnabledSkills(
            skills,
            firstSkills.map(({ id }) => id),
        );

        if (!enabledSkills.includes(id)) {
            throw new RequestException('Bad Request', 'The skill is not available');
        }

        await userRepository.activateSkill(address, id);
        return userSkillsStorage.add(address, id);
    }

    async addSocialNetwork(address: string, socialNetwork: ISocialNetwork) {
        return userRepository.addSocialNetwork(address, socialNetwork);
    }

    async processTransactionMetadata(metaArr: TransactionMetadata[] = []) {
        let levelUpCount = 0;
        let resetSkillsCount = 0;

        for (const meta of metaArr) {
            if (
                !meta.metadata ||
                meta.metadata !== 'invoke_script' ||
                !meta?.invoke_script?.d_app_address ||
                base58Encode(meta.invoke_script.d_app_address) !== configService.getValue('SKILL_TREE_DAPP')
            ) {
                continue;
            }

            switch (meta.invoke_script?.function_name) {
                case 'levelUp': {
                    const data = meta.invoke_script?.result?.data?.find(({ key = '' }) => key.endsWith('_level'));

                    if (!data) continue;

                    const { int_value: currentLevel, key } = data;
                    const [userAddress] = key?.split('_') ?? [];

                    await userRepository.updateLevel(userAddress, parseInt(currentLevel?.toString() ?? '', 10));
                    levelUpCount++;
                    break;
                }

                case 'reset': {
                    const data = meta.invoke_script?.result?.data?.find(({ key = '' }) =>
                        key.endsWith('_skillsResetTimes'),
                    );

                    if (!data) continue;

                    const { int_value: resetTimes, key } = data;
                    const [userAddress] = key?.split('_') ?? [];

                    await userRepository.resetSkills(userAddress, parseInt(resetTimes?.toString() ?? '', 10));
                    userSkillsStorage.reset(userAddress);
                    resetSkillsCount++;
                    break;
                }

                default:
                    break;
            }
        }

        if (levelUpCount > 0) {
            log(`Updated level for ${levelUpCount} users`);
        }

        if (resetSkillsCount > 0) {
            log(`Reset skills for ${resetSkillsCount} users`);
        }
    }

    async isAddressLivenessVerified(address: string): Promise<boolean> {
        const user = await userRepository.findUser(address);
        const livenessVerificationTime = appConfigService.getLivenessVerificationTime();
        return (
            !!user.livenessVerification &&
            dayjs().diff(user.livenessVerification.lastVerifiedAt, 'hours') < livenessVerificationTime
        );
    }

    async getLockedDucks(address: string): Promise<HuntDuckDetails[]> {
        const [ducks, duckProps] = await Promise.all([
            apiService.getLockedHuntDucks(address),
            apiService.getDuckProps({ lockedOn: HUNT_DAPP_ADDRESS }),
        ]);

        const huntDucks: HuntDuckDetails[] = [];

        for (const duck of ducks) {
            const duckParams = {
                assetId: duck.assetId,
                name: duck.name,
                issueTimestamp: duck.issueTimestamp,
                huntPower: duckProps[duck.assetId]?.rarity,
                canBreed: duckProps[duck.assetId]?.canBreed,
            };

            const [huntTotalCapacity, huntDailyCapacity] = await Promise.all([
                gameParamsServices.getDuckTotalCapacity(duckParams),
                gameParamsServices.getDuckDailyLimit(duckParams),
            ]);

            huntDucks.push({
                ...duck,
                huntTotalCapacity,
                huntDailyCapacity,
                huntPower: duckParams.huntPower,
            });
        }

        return huntDucks;
    }

    async updateQuantityOfEggs(address: string, quantityOfEggs: number) {
        return await userRepository.updateQuantityOfEggs(address, quantityOfEggs);
    }

    private getSkillSummary(address: string, type: SkillType): number {
        const activatedSkills = this.getActivatedSkills(address);

        return activatedSkills.skills
            .filter((item) => item?.skill === type)
            .reduce((sum, item) => sum + item.bonus, DEFAULT_SKILL_VALUES[type]);
    }
}

export default new UserService();
