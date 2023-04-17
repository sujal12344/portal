import CommonWarsService from '$shared/services/wars';

import assetsService from './AssetsService';
import helperService from './HelperService';

class BackendWarsService extends CommonWarsService {
    helperService = helperService;

    assetsService = assetsService;
}

const warsService = new BackendWarsService();

export default warsService;
