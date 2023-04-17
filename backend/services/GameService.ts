import CommonGameApiService from '$shared/services/game';

import { API_URL } from '../constants';
import helperService from './HelperService';

class BackendGameService extends CommonGameApiService {
    helperService = helperService;

    API_URL = API_URL;
}

const gameService = new BackendGameService();

export default gameService;
