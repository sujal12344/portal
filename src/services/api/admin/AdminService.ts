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

    async trustedReferrerAddress(
        address: addressId,
        { authSignature }: { authSignature: AuthSignature },
    ): Promise<void> {
        return this.helperService.http.patch(this.getUrl(`/known-of-refferer/${address}`, authSignature), {
            trustworthy: true,
        });
    }

    async cleanDuckling(assetId: string, { authSignature }: { authSignature: AuthSignature }): Promise<void> {
        return this.helperService.http.post(this.getUrl(`/clean-duckling`, authSignature), {
            assetId,
        });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async getBannedPlayers({ authSignature }: { authSignature: AuthSignature }): Promise<any> {
        return this.helperService.http.get(this.getUrl(`/wars/banned`, authSignature));
    }

    async unban(
        userAddress: string,
        gameId: string,
        { authSignature }: { authSignature: AuthSignature },
    ): Promise<void> {
        return this.helperService.http.post(this.getUrl(`/wars/unban`, authSignature), {
            userAddress,
            gameId,
        });
    }

    async ban(userAddress: string, gameId: string, { authSignature }: { authSignature: AuthSignature }): Promise<void> {
        return this.helperService.http.post(this.getUrl(`/wars/ban`, authSignature), {
            userAddress,
            gameId,
        });
    }

    async getLapInfo(userAddress: string, { authSignature }: { authSignature: AuthSignature }): Promise<void> {
        return this.helperService.http.get(this.getUrl(`/wars/laps/${userAddress}`, authSignature));
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async getByIp(lastIP: string, { authSignature }: { authSignature: AuthSignature }): Promise<any> {
        return this.helperService.http.get(this.getUrl(`/wars/ip/${lastIP}`, authSignature));
    }

    async getRoundsByWinner(winner: string, { authSignature }: { authSignature: AuthSignature }): Promise<void> {
        return this.helperService.http.get(this.getUrl(`/wars/rounds/${winner}`, authSignature));
    }

    async disTrustAddress(address: addressId, { authSignature }: { authSignature: AuthSignature }): Promise<void> {
        return this.helperService.http.patch(this.getUrl(`/known-addresses/${address}`, authSignature), {
            trustworthy: false,
        });
    }

    async disTrustReferrerAddress(
        address: addressId,
        { authSignature }: { authSignature: AuthSignature },
    ): Promise<void> {
        return this.helperService.http.patch(this.getUrl(`/known-of-refferer/${address}`, authSignature), {
            trustworthy: false,
        });
    }
}

export default new AdminService();
