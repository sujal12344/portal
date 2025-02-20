import CommonFarmingService from '$shared/services/farming';
import { fetchFarmStats } from './CacheService/farms';

import helperService from './HelperService';

class BackendFarmingService extends CommonFarmingService {
    protected helperService = helperService;

    FARMING_CALCULATION_VALUE = process.env.NODE_ENV === 'production' ? 3750000 : 2500000;

    fetchFarmStats = async () => {
        const result = await fetchFarmStats();
        return result;
    };
}

const farmingService = new BackendFarmingService();

export default farmingService;
