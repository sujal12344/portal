import { AuctionData } from '$shared/types/auctions';
import { urlString } from '$shared/utils';

import helperService from '../helper';

class FrontendCacheService {
    protected helperService = helperService;

    fetchAuctions = async (auctionIds: string[], withNfts = false): Promise<AuctionData[]> => {
        try {
            const data = await this.helperService.http.get<AuctionData[]>(
                urlString(`${this.helperService.API_URL}/v1/auctions`, { auctionIds, size: 200_000 }),
            );
            return data.data;
        } catch (error: unknown | Error) {
            console.error('An error occurred in method fetchAuction:', (error as Error)?.message);
            throw error;
        }
    };
}

export default FrontendCacheService;
