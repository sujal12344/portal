import { getAddress } from '$shared/domain/constants';
import CommonDuckHouseService from '$shared/services/duck-house';

import assetsService from './AssetsService';
import helperService from './HelperService';
import productionService from './ProductionService';

class BackendDuckHouseService extends CommonDuckHouseService {
    helperService = helperService;

    assetsService = assetsService;

    productionService = productionService;
}

export const duckHouseService = new BackendDuckHouseService(getAddress('DUCK_HOUSE_DAPP'), 'ART-HOUSE');
export const megaDuckHouseService = new BackendDuckHouseService(getAddress('MEGA_DUCK_HOUSE_DAPP'), 'ART-BIGHOUSE');

export const xmasStbleService = new BackendDuckHouseService(getAddress('XMAS_STBLE_DAPP'), 'ART-XMAS_STBLE');
