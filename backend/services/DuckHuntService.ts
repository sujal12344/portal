import { getAddress } from '$shared/domain/constants';
import CommonThirdPartyService from '$shared/services/third-party';
import { log } from '$shared/services/log';
import { isDevOnlyEnv, singleton } from '$shared/utils';

import { HUNT_SERVICE_URL } from '../constants';
import helperService from './HelperService';
import { isPortTaken } from '../utils';

const HUNT_DAPP = getAddress('NEW_HUNT_DAPP');

class BackendDuckHuntService extends CommonThirdPartyService {
    protected MAIN_HUNT_URL = HUNT_SERVICE_URL;

    protected STAGING_HUNT_URL = 'https://hunt.staging.wavesducks.com';

    protected DAPP_ADDRESS = HUNT_DAPP;

    protected helperService = helperService;

    protected isHuntServiceRunning = singleton(async (): Promise<boolean> => {
        if (!isDevOnlyEnv()) {
            return true;
        }
        const isRunning = await isPortTaken(9001);

        if (!isRunning) {
            log('Local hunt service not running, use staging one');
        }

        return isRunning;
    });

    getBaseUrl = (): Promise<string> =>
        this.isHuntServiceRunning().then((isRunning) => (isRunning ? this.MAIN_HUNT_URL : this.STAGING_HUNT_URL));
}

const duckHuntService = new BackendDuckHuntService();

export default duckHuntService;
