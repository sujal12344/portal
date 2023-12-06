import type { AuthSignature } from '$shared/types';
import { urlString } from '$shared/utils';

import { API_URL } from '$/constants';

import helperService from '../helper';

export class AdminService {
    protected helperService = helperService;

    protected getUrl = (path: `/${string}`, authSignature: AuthSignature, query: Record<string, string> = {}): string =>
        urlString(`${API_URL}/v1/admin${path}`, {
            ...query,
            k: authSignature.publicKey,
            s: authSignature.signature,
            t: authSignature.timestamp,
        });

    async trustAddress(address: addressId, { authSignature }: { authSignature: AuthSignature }): Promise<void> {
        return this.helperService.http.patch(this.getUrl(`/known-addresses/${address}`, authSignature), {
            trustworthy: true,
        });
    }

    async cleanDuckling(assetId: string, { authSignature }: { authSignature: AuthSignature }): Promise<void> {
        console.log('CLEAN DUCKLING ADMINSERVICE', authSignature);
        return this.helperService.http.post(this.getUrl(`/clean-duckling`, authSignature), {
            assetId,
        });
    }

    async disTrustAddress(address: addressId, { authSignature }: { authSignature: AuthSignature }): Promise<void> {
        return this.helperService.http.patch(this.getUrl(`/known-addresses/${address}`, authSignature), {
            trustworthy: false,
        });
    }
}

export default new AdminService();
