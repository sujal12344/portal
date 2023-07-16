import CommonTurtlesService from '$shared/services/turtles';

import { IMAGES_SERVICE_URL, APP_URL } from '$/constants';

import helperService from '../helper';
import assetsService from '../assets';
import turtlesIncubatorService from '../turtles-incubator';
import productionService from '../production';

class FrontendTurtleService extends CommonTurtlesService {
    helperService = helperService;

    assetsService = assetsService;

    turtlesIncubatorService = turtlesIncubatorService;

    productionService = productionService;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;

    APP_URL = APP_URL;
}

export default FrontendTurtleService;
