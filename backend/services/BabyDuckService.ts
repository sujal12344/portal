import CommonBabyDuckService from '$shared/services/baby-duck';

import assetsService from './AssetsService';
import genesisDucklingService from './GenesisDucklingService';
import helperService from './HelperService';

class BackendBabyDuckService extends CommonBabyDuckService {
    helperService = helperService;

    assetsService = assetsService;

    genesisDucklingService = genesisDucklingService;
}

const babyDuckService = new BackendBabyDuckService();

export default babyDuckService;
