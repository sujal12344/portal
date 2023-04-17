import { UNKNOWN_ADDRESS } from '../constants';
import statsService from '../StatsService';
import appConfigService from '../AppConfigService';
import goldenEggsServices from '../services/golden-eggs';

type UserStats = {
    maxEggsPerDay: number;
    totalCapacity: number;
    openedEggsLast24h: number;
    totalEarned: number;
    totalOpened: number;
};

class StatsEndpointServices {
    getStatsForAddress = async (address: string, deviceId?: string): Promise<UserStats> => {
        const [maxEggsPerDay, totalCapacity, { total: totalOpened, lastDay: openedEggsLast24h }, totalEarned] =
            await Promise.all([
                statsService.getUsersMaxEggsPerDay(address),
                statsService.getUserTotalCapacity(address, deviceId),
                goldenEggsServices.getUserOpenedEggsCount(address, deviceId),
                statsService.getUserTotalEarnedSpice(address, deviceId),
            ]);

        return {
            maxEggsPerDay,
            totalCapacity,
            openedEggsLast24h,
            totalEarned,
            totalOpened,
        };
    };

    getStatsForDevice = async (deviceId: string): Promise<UserStats> => {
        const maxEggsPerDay = appConfigService.getDefaultMaxRewardsPerDevicePerDay();
        const totalCapacity = appConfigService.getDefaultCapacityLimitPerDevice();

        const [{ total: totalOpened, lastDay: openedEggsLast24h }, totalEarned] = await Promise.all([
            goldenEggsServices.getUserOpenedEggsCount(UNKNOWN_ADDRESS, deviceId),
            statsService.getUserTotalEarnedSpice(UNKNOWN_ADDRESS, deviceId),
        ]);

        return {
            maxEggsPerDay,
            totalCapacity,
            openedEggsLast24h,
            totalEarned,
            totalOpened,
        };
    };
}

const statsEndpointServices = new StatsEndpointServices();

export default statsEndpointServices;
