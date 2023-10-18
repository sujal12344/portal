import { getAddress } from '$shared/domain/constants';
import CommonThirdPartyService from '$shared/services/third-party';
import { log, logError } from '$shared/services/log';
import { isDevOnlyEnv, singleton } from '$shared/utils';

import { HUNT_SERVICE_URL } from '../constants';
import helperService from './HelperService';
import { isPortTaken } from '../utils';
import axios from 'axios';
import { TRewardPreview } from '$shared/types/hunt';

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

    getEggReward = async (eggId: string): Promise<TRewardPreview | null> => {
        const baseUrl = await this.getBaseUrl();
        const url = `/api/v1/egg-reward-preview/${eggId}`;
        try {
            const { data } = await axios.get(`${baseUrl}${url}`);
            return data;
        } catch (e) {
            logError(e, '[ERROR][GET_EGG_REWARD]');
            return null;
        }
    };
}

const duckHuntService = new BackendDuckHuntService();

export default duckHuntService;
