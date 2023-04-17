import { ONE_HOUR } from '$shared/constants';
import CommonCollectiveFarmService from '$shared/services/collective-farm';
import { withCache } from '$shared/utils';

import helperService from './HelperService';
import cacheService from './CacheService';

class BackendCollectiveFarmService extends CommonCollectiveFarmService {
    helperService = helperService;

    getCollectiveFarms = withCache(() => cacheService.fetchCollectiveFarms(), ONE_HOUR);
}

const collectiveFarmService = new BackendCollectiveFarmService();

export default collectiveFarmService;
