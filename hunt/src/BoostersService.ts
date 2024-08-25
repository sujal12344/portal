import apiService from './ApiService';
import huntService from './HuntService';
import { RequestException } from './structures/exceptions';
import boosterRepository from './repository/boosters';
import goldenEggsRepository from './repository/golden-eggs';
import { BoosterTypeEnum } from './types/boosters';
import userLocationsRepository from './repository/user-locations';

export const GingerbreadDucksRadius = 1000;

export class BoostersService {
    async getUserBoosters(address: string) {
        const data = await apiService.getUserBoosters(address);

        return data;
    }

    async doesUserHaveActiveGingerbread(address: string): Promise<boolean> {
        const data = await boosterRepository.getActiveGingerbread({ owner: address });
        return !!data;
    }

    async activateBooster({ userAddress, boosterId, boosterType }) {
        console.log('activateBooster', { userAddress, boosterId, boosterType });
        const { location } = await userLocationsRepository.getUserLastLocation(userAddress);

        await boosterRepository.activateBooster({ boosterId, location });

        if (boosterType === BoosterTypeEnum.Snowball) {
            await goldenEggsRepository.freezeEggsInLocation({ boosterId, location });
        }

        if (boosterType === BoosterTypeEnum.Tinsel) {
            await huntService.generateEggForUserDucks(userAddress);
        }
        if (boosterType === BoosterTypeEnum.STinsel) {
            for (var i = 0; i < 9; i++) {
                await huntService.generateEggForUserDucks(userAddress);
            }
        }
        if (boosterType === BoosterTypeEnum.XTinsel) {
            for (var i = 0; i < 81; i++) {
                await huntService.generateEggForUserDucks(userAddress);
            }
        }
    }
}

const boostersService = new BoostersService();
export default boostersService;
