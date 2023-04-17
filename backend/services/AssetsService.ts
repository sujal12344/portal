import CommonAssetsService from '$shared/services/assets';

import helperService from './HelperService';

class BackendAssetsService extends CommonAssetsService {
    helperService = helperService;
}

const assetsService = new BackendAssetsService();

export default assetsService;
