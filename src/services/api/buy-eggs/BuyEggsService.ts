import axios from 'axios';

import { isAddress } from '$shared/domain/guards';
import { urlString } from '$shared/utils';

import { API_URL } from '$/constants';

import type { IPaymentLog, TransferAddress, TransferPlatform } from './types';
import { authService } from '../../authentication';
import { DepositAddressPairEnum } from './enums';

class BuyEggsService {
    accessToken: string | null = null;

    baseUrl = 'https://api.waves.exchange';

    async setLog(data: IPaymentLog): Promise<void> {
        axios
            .post(`${API_URL}/v1/payment-log`, data)
            .then((response) => response.data)
            .catch((response) => response);
    }

    async getLog(address: string): Promise<IPaymentLog[]> {
        if (!isAddress(address)) {
            return [];
        }

        try {
            const { data } = await axios.get<{ data: IPaymentLog[]; status: number }>(
                urlString(`${API_URL}/v1/payment-log`, { address }),
            );

            return data.data;
        } catch (e) {
            console.error('[ERROR] Trying to get payment log for', address, e);
            return [];
        }
    }

    async fetchAccessToken(publicKey: string, authType: string): Promise<string | void> {
        if (this.accessToken !== null) {
            return this.accessToken;
        }
        if (publicKey && authType) {
            const chainCode = 'W'.charAt(0);
            const clientId = 'waves.exchange';
            const seconds = Math.round((Date.now() + 1000 * 60 * 60 * 24 * 7) / 1000); // Token for a week
            const message = `${chainCode}:${clientId}:${seconds}`;
            const signature = await authService.signCustomData(authType, message);
            return fetch(`${this.baseUrl}/v1/oauth2/token`, {
                method: 'POST',
                headers: {
                    'Content-type': 'application/x-www-form-urlencoded',
                },
                body: [
                    'grant_type=password',
                    'scope=general',
                    `username=${encodeURIComponent(publicKey)}`,
                    `password=${encodeURIComponent(`${seconds}:${signature}`)}`,
                    `client_id=${clientId}`,
                ].join('&'),
            })
                .then((response) => response.json())
                .then((response) => {
                    if (response.error) throw new Error('Token was not retrieved');
                    return response.access_token;
                });
        }
    }

    casheETH;

    casheUSDT;

    casheBTC;

    async getDepositAddress(
        publicKey: string,
        authType: string,
        pair: DepositAddressPairEnum,
    ): Promise<TransferAddress> {
        let url;
        if (pair === DepositAddressPairEnum.ETH_ETH) {
            if (this.casheETH) return this.casheETH;
            url = `${this.baseUrl}/v1/deposit/addresses/ETH/ETH`;
        } else if (pair === DepositAddressPairEnum.USDT_BSC) {
            if (this.casheUSDT) return this.casheUSDT;
            url = `${this.baseUrl}/v1/deposit/addresses/USDT/BSC`;
        } else if (pair === DepositAddressPairEnum.USDT_ETH) {
            if (this.casheUSDT) return this.casheUSDT;
            url = `${this.baseUrl}/v1/deposit/addresses/USDT/ETH`;
        } else if (pair === DepositAddressPairEnum.BTC_BTC) {
            if (this.casheBTC) return this.casheBTC;
            url = `${this.baseUrl}/v1/deposit/addresses/BTC/BTC`;
        }

        if (this.accessToken === null) {
            this.accessToken = (await this.fetchAccessToken(publicKey, authType)) || null;
        }
        const result = await axios
            .get(url, {
                headers: {
                    Authorization: `Bearer ${this.accessToken}`,
                },
            })
            .then((e) => ({
                address: e.data.deposit_addresses[0],
                depositLimits: e.data.currency.allowed_amount,
            }));
        if (pair === DepositAddressPairEnum.ETH_ETH) this.casheETH = result;
        else if (pair === DepositAddressPairEnum.USDT_BSC) this.casheUSDT = result;
        else if (pair === DepositAddressPairEnum.USDT_ETH) this.casheUSDT = result;
        else if (pair === DepositAddressPairEnum.BTC_BTC) this.casheBTC = result;
        return result;
    }

    async getDepositNetwork(platformId: string): Promise<TransferPlatform> {
        return axios.get(`${this.baseUrl}/v1/platforms/${platformId}`).then(({ data }) => data);
    }

    async buyEggs(amount: number, authType: string, assetId: string | null): Promise<void> {
        return authService.buyEggs(authType, amount, assetId);
    }
}

export default BuyEggsService;
