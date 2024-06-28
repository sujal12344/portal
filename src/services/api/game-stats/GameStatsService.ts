import CommonGameStatsService from '$shared/services/game-stats/GameStatsService';

import { API_URL, NODE_URL } from '$/constants';

import helperService from '../helper';

class FrontendGameStatsService extends CommonGameStatsService {
    helperService = helperService;

    API_URL = API_URL;

    NODE_URL = NODE_URL;
}

export default FrontendGameStatsService;
