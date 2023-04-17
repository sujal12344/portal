import CommonMarketService from '$shared/services/market';

import artefactService from '../artefact';

class FrontendMarketService extends CommonMarketService {
    artefactService = artefactService;
}

export default FrontendMarketService;
