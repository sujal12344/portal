import { AuctionEntity } from '$shared/types/auctions';

import helperService from '../helper';

class FrontendCacheService {
    protected helperService = helperService;

    fetchAuctions = async (auctionIds: string[]): Promise<AuctionEntity[]> => {
        try {
            const params = { params: auctionIds, size: 200_000 };
            const data = await this.helperService.http.get<AuctionEntity[]>(
                `${this.helperService.API_URL}/v1/auctions`,
                params,
            );
            return data.data;
        } catch (error: unknown | Error) {
            console.error('An error occurred in method fetchAuction:', (error as Error)?.message);
            throw error;
        }
    };
}

export default FrontendCacheService;
