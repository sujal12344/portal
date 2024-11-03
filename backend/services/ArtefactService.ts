import CommonArtefactService from '$shared/services/artefact';
import { Pagination } from '$shared/types';

import { APP_URL, IMAGES_SERVICE_URI } from '../constants';
import accountBoosterService from './AccountBoosterService';
import assetsService from './AssetsService';
import auctionService from './AuctionService';
import cacheService from './CacheService';
import { duckHouseService, megaDuckHouseService, xmasStbleService } from './DuckHouseService';
import helperService from './HelperService';
import wearablesService from './WearablesService';

class BackendArtefactService extends CommonArtefactService {
    APP_URL = APP_URL;

    helperService = helperService;

    auctionService = auctionService;

    accountBoosterService = accountBoosterService;

    assetsService = assetsService;

    duckHouseService = duckHouseService;

    xmasStbleService = xmasStbleService;

    wearablesService = wearablesService;

    megaDuckHouseService = megaDuckHouseService;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URI;

    fetchArtefactsOnSale = async (filters?: Pagination) => {
        const { page, size } = filters;
        const { data } = await cacheService.fetchArtefactsOnSale({ page, size });
        return data;
    };
}

const artefactService = new BackendArtefactService();

export default artefactService;
