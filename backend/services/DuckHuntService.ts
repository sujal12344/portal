import { getAddress } from '$shared/domain/constants';
import CommonThirdPartyService from '$shared/services/third-party';
import { log, logError } from '$shared/services/log';
import { isDevOnlyEnv, singleton } from '$shared/utils';

import { HUNT_SERVICE_URL } from '../constants';
import helperService from './HelperService';
import { isPortTaken } from '../utils';
import axios from 'axios';
import { TRewardPreview } from '$shared/types/hunt';
import { AuthSignature } from '$shared/types';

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

    protected getAuthParams = (authSignature: AuthSignature): { s: string; t: number; k: string } => ({
        s: authSignature.signature,
        t: authSignature.timestamp,
        k: authSignature.publicKey,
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

    fetchHuntUserInfo = async ({
        address,
        authSignature,
    }: {
        address: addressId | string;
        authSignature: AuthSignature;
    }): Promise<any> => {
        const baseUrl = await this.getBaseUrl();
        const url = `${baseUrl}$/hunt/v1/user-info/${address}`;
        const { data } = await helperService.http.get<any>(url, {
            params: this.getAuthParams(authSignature),
        });

        return data;
    };
}

const duckHuntService = new BackendDuckHuntService();

export default duckHuntService;
