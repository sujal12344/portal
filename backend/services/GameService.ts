import CommonGameApiService from '$shared/services/game';
import { Pagination, Sort } from '$shared/types';

import { API_URL } from '../constants';
import cacheService from './CacheService';
import helperService from './HelperService';

class BackendGameService extends CommonGameApiService {
    helperService = helperService;

    API_URL = API_URL;

    fetchFreeMantlesOnAddress = async (address: addressId): Promise<{ data }> => {
        const data = await cacheService.fetchUserFreeMantles(address);

        return { data };
    };
}

const gameService = new BackendGameService();

export default gameService;
