import CommonBabyDuckService from '$shared/services/baby-duck';

import assetsService from './AssetsService';
import helperService from './HelperService';
import genesisDucklingService from './GenesisDucklingService';

class BackendBabyDuckService extends CommonBabyDuckService {
    helperService = helperService;

    assetsService = assetsService;

    genesisDucklingService = genesisDucklingService;
}

const babyDuckService = new BackendBabyDuckService();

export default babyDuckService;
