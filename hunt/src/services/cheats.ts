import { CheatReasonsEnum } from '../config/types';
import userLocationsRepository from '../repository/user-locations';
import cheatsRepository from '../repository/cheats';

class CheatsService {
    async detectCheaters() {
        const speedExceedingPoints = await userLocationsRepository.getBySpeed(400);

        const cheats = speedExceedingPoints.map((location) => ({
            userAddress: location.address,
            deviceId: location.deviceId,
            reason: CheatReasonsEnum.BigSpeed,
            meta: location,
        }));

        await cheatsRepository.create(cheats);
    }
}

const cheatsService = new CheatsService();

export default cheatsService;
