import CommonTurtlesFarmingService from '$shared/services/turtles-farming';

import helperService from './HelperService';

class BackendTurtlesFarmingService extends CommonTurtlesFarmingService {
    protected helperService = helperService;
}

const turtlesFarmingService = new BackendTurtlesFarmingService();

export default turtlesFarmingService;
