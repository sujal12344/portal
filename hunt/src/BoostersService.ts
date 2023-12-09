import apiService from './ApiService';
import { RequestException } from './structures/exceptions';
import boosterRepository from './repository/boosters';
import goldenEggsRepository from './repository/golden-eggs';
import { BoosterType } from './types';
import { BoosterTypeEnum } from './types/boosters';

export class BoostersService {
    async getUserBoosters(address: string) {
        const data = await apiService.getUserBoosters(address);

        return data;
    }

    async activateBooster({ userAddress, location, boosterType }) {
        const data = await apiService.getUserBoosters(userAddress);
        const booster = data.find(({ name }) => boosterType === name);

        if (!booster) {
            throw new RequestException('Bad Request', 'You cannot use the booster', {
                meta: {
                    userAddress,
                    boosterType,
                },
            });
        }

        if (boosterType === BoosterTypeEnum.Snowball) {
            await boosterRepository.activateBooster({ boosterId: booster.assetId, location });
            await goldenEggsRepository.freezeEggsInLocation({ boosterId: booster.assetId, location });
        }
    }
}

const boostersService = new BoostersService();
export default boostersService;
