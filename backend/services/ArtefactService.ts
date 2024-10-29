import CommonArtefactService from '$shared/services/artefact';

import { APP_URL } from '../constants';
import accountBoosterService from './AccountBoosterService';
import assetsService from './AssetsService';
import auctionService from './AuctionService';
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
}

const artefactService = new BackendArtefactService();

export default artefactService;
