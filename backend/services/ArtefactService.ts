import CommonArtefactService from '$shared/services/artefact';

import { APP_URL } from '../constants';
import helperService from './HelperService';
import auctionService from './AuctionService';
import accountBoosterService from './AccountBoosterService';
import assetsService from './AssetsService';
import wearablesService from './WearablesService';
import {
    duckHouseService,
    megaDuckHouseService,
    legacyDuckHouseService,
    legacyMegaDuckHouseService,
    xmasStbleService,
} from './DuckHouseService';

class BackendArtefactService extends CommonArtefactService {
    APP_URL = APP_URL;

    helperService = helperService;

    auctionService = auctionService;

    accountBoosterService = accountBoosterService;

    assetsService = assetsService;

    duckHouseService = duckHouseService;

    megaDuckHouseService = legacyMegaDuckHouseService;

    legacyDuckHouseService = legacyDuckHouseService;

    legacyMegaDuckHouseService = megaDuckHouseService;

    xmasStbleService = xmasStbleService;

    wearablesService = wearablesService;
}

const artefactService = new BackendArtefactService();

export default artefactService;
