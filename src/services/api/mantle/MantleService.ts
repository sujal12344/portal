import { isAddress } from '$shared/domain/guards';
import CommonMantleService from '$shared/services/mantle';
import type { ContractStringData } from '$shared/types';
import { IMantleDetails } from '$shared/types/games';
import { urlString } from '$shared/utils';
import { AxiosError } from 'axios';
import { getAddress } from '$shared/domain/constants';

import assetsService from '../assets';
import helperService from '../helper';

class FrontendMantleService extends CommonMantleService {
    helperService = helperService;

    assetsService = assetsService;

    fetchFreeMantlesV2 = async (address: addressId, onlyAvailable = false): Promise<IMantleDetails[]> => {
        if (!isAddress(address)) {
            return [];
        }
        try {
            const { data } = await this.helperService.http.get<any>(
                urlString(`${this.helperService.API_URL}/v2/addresses/${address}/mantles/free`),
                {
                    params: { size: 200_000 },
                },
            );
            if (onlyAvailable) {
                return data.data.filter((mantle: IMantleDetails) => !mantle.blacklisted);
            }

            return data.data;
        } catch (error: unknown) {
            if (error instanceof AxiosError) {
                throw new Error(`[ERROR][FETCH USER PAGE DUCKS]: ${error.response?.data.message}`);
            } else {
                console.error(error);
                throw new Error('[ERROR][FETCH USER PAGE DUCKS]: unknown error');
            }
        }
    };

    /**
     * Get complete mantle details including level and boost for an equipped mantle
     * @param duckId - The asset ID of the duck
     * @returns Promise<{ hasMantle: boolean; mantleId?: string; level?: number; boost?: number }>
     */
    getDuckMantleDetails = async (
        duckId: string,
    ): Promise<{ hasMantle: boolean; mantleId?: string; level?: number; boost?: number }> => {
        if (!duckId) {
            return { hasMantle: false };
        }

        try {
            // Check if duck has a mantle equipped by querying VEGG_FARMING_DAPP via cache or BE
            const VEGG_FARMING_DAPP_ADDRESS = getAddress('VEGG_FARMING_DAPP');
            const mantleKey = `${duckId}_mantleId`;

            let entry: ContractStringData<string, string> | undefined;

            try {
                const entries = await this.helperService.fetchContractDataByKeys<ContractStringData<string, string>>(
                    VEGG_FARMING_DAPP_ADDRESS,
                    [mantleKey],
                    { useCache: true },
                );
                console.debug('[MantleService.getDuckMantleDetails] cache entries', { duckId, mantleKey, entries });
                entry = entries?.[0];
            } catch (e) {
                console.warn('[MantleService.getDuckMantleDetails] cache fetch failed, falling back to backend', e);
            }

            // 2) Fallback to backend
            if (!entry || !entry.value) {
                try {
                    const entries = await this.helperService.fetchContractDataByKeys<
                        ContractStringData<string, string>
                    >(VEGG_FARMING_DAPP_ADDRESS, [mantleKey]);
                    console.debug('[MantleService.getDuckMantleDetails] backend entries', { entries });
                    entry = entries?.[0];
                } catch (e) {
                    console.warn('[MantleService.getDuckMantleDetails] backend fetch failed, trying match', e);
                }
            }

            if (!entry || !entry.value) {
                return { hasMantle: false };
            }

            const mantleId = entry.value;

            // Get mantle level from MANTLE_DAPP
            const levelResponse = await this.fetchItemLevel(mantleId);
            const level = levelResponse?.value ?? 0;

            // Calculate boost based on level (same formula as in MantleBoost component)
            const boost = level > 0 ? 1 + level * 0.01 : 1; // 1% boost per level

            return {
                hasMantle: true,
                mantleId,
                level,
                boost,
            };
        } catch (error) {
            console.error('Error fetching mantle details:', error);
            return { hasMantle: false };
        }
    };
}

export default FrontendMantleService;
