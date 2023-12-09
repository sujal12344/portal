import apiService from './ApiService';
import huntService from './HuntService';
import { RequestException } from './structures/exceptions';
import boosterRepository from './repository/boosters';
import goldenEggsRepository from './repository/golden-eggs';
import { BoosterTypeEnum } from './types/boosters';

export const GingerbreadDucksRadius = 2000;

export class BoostersService {
    async getUserBoosters(address: string) {
        const data = await apiService.getUserBoosters(address);

        return data;
    }

    async doesUserHaveActiveGingerbread(address: string): Promise<boolean> {
        const data = await boosterRepository.getActiveGingerbread({ owner: address });
        return !!data;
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

        await boosterRepository.activateBooster({ boosterId: booster.assetId, location });

        if (boosterType === BoosterTypeEnum.Snowball) {
            await goldenEggsRepository.freezeEggsInLocation({ boosterId: booster.assetId, location });
        }

        if (boosterType === BoosterTypeEnum.Tinsel) {
            await huntService.generateEggForUserDucks(userAddress);
        }
    }
}

const boostersService = new BoostersService();
export default boostersService;
