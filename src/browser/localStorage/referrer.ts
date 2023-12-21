import { API_URL } from '$/constants';
import { AuthDataSignService } from '$/services/authentication';

import helperService from '../../services/api/helper';
import authService from '../../services/authentication/instance';

const sendReferrer = async (referrer: string, authType: string, publicKey: string): Promise<void> => {
    const service = helperService;
    if (!AuthDataSignService.isAuthDataSigned()) {
        await AuthDataSignService.sign(authType, publicKey);
    }
    const userAddress: string = authService.getAccountAddress();

    await service.http.post(
        `${API_URL}/v1/referrer`,
        {
            user: userAddress,
            referrer,
        },
        { params: AuthDataSignService.authParams },
    );
};
export const setReferrerAddress = (referral: string): string => {
    localStorage.setItem('referrer', referral);
    return referral;
};

export const getReferrerAddress = (): string => {
    const referrer = localStorage.getItem('referrer');
    return referrer && referrer !== 'undefined' && referrer !== undefined ? referrer : '';
};

export const getReferrerAddressAndStore = (authType: string, publicKey: string): string => {
    const referrer = localStorage.getItem('referrer');
    //TODO: do a call to the backend
    const getReferrer = referrer && referrer !== 'undefined' && referrer !== undefined ? referrer : '';
    console.log('TESTTTTTTTTTT');
    if (getReferrer) {
        console.log('referrrerr foundd');
        if (publicKey) {
            console.log('pubkey foundd');
            void sendReferrer(getReferrer, authType, publicKey);
        }
    }
    return getReferrer;
};
