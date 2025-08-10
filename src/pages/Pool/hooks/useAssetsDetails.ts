import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { AssetDetails } from '$shared/types';

import { NODE_URL } from '$/constants';
import helperService from '$/services/api/helper';

interface TokensDetails {
    assets: string[];
}

const assetsDetails = async ({ assets }: TokensDetails) => {
    try {
        if (assets.length > 0) {
            const queryParams = assets
                .filter((asset) => asset !== 'WAVES')
                .map((id) => `id=${id}`)
                .join('&');
            const fecthTokens = await helperService.http.get(`${NODE_URL}/assets/details?${queryParams}`);

            const response = fecthTokens.data as AssetDetails[];
            response.push({
                assetId: 'WAVES',
                decimals: 8,
                description: 'Waves',
                issueHeight: 1,
                issueTimestamp: 1460678400000,
                issuer: 'WAVES',
                issuerPublicKey: '',
                name: 'Waves',
                originTransactionId: '',
            } as AssetDetails);
            return response.map((asset) => ({
                ...asset,
                decimals: Number(asset.decimals),
            }));
        }

        return null;
    } catch (error) {
        console.error('Error fetching assets details', error);
        return null;
    }
};

const useAssetsDetails = (assets: string[]): UseQueryResult<AssetDetails[] | null> =>
    useQuery({
        queryKey: ['assetsDetails', assets],
        queryFn: async () => assetsDetails({ assets }),
    });

export default useAssetsDetails;
