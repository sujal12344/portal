import { RentalDuckStatus } from '../../../cache-common/models/rental-ducks';

export interface RentalDucksFilters {
    productivityFrom?: number;
    productivityTo?: number;
    rewardFrom?: number;
    rewardTo?: number;
    capacityFrom?: number;
    capacityTo?: number;
    dailyEggFrom?: number;
    dailyEggTo?: number;
    lockTimeInDays?: number[];
    userAddress?: string;
    status?: RentalDuckStatus | string;
    owner?: { $ne: string } | string | Object;
}
