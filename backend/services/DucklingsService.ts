import type { CacheApi, Sort, Duckling } from '$shared/types';
import { generateDucklingName, getDucklingDescription } from '$shared/domain/ducks';

import { IMAGES_SERVICE_URL } from '../constants';
import cacheService from './CacheService';

export class DucklingsService {
    protected injectNames = <T extends { assetId: ducklingId }>(
        duckling: T,
    ): T & { givenName: string; description: string } => {
        const givenName = generateDucklingName(duckling.assetId);
        const description = getDucklingDescription(duckling.assetId);

        return {
            ...duckling,
            givenName,
            description,
        };
    };

    protected injectPicture = <T extends { assetId: string }>(duckling: T): T & { picture: string } => {
        const { assetId } = duckling;

        return {
            ...duckling,
            picture: `${IMAGES_SERVICE_URL}/api/ducklings/${assetId}.svg`,
        };
    };

    protected injectFields = (duckling: CacheApi.Duckling): Duckling => this.injectNames(this.injectPicture(duckling));

    async fetchUserDucklings(
        address: addressId,
        filters?: CacheApi.UserDucklingsFilters,
        sort?: Sort,
    ): Promise<CacheApi.Paged<CacheApi.Duckling>> {
        const { data, pagination } = await cacheService.fetchUserDucklings(address, filters, sort);

        return {
            data: data.map(this.injectFields),
            pagination,
        };
    }

    async fetchDuckling(ducklingId: ducklingId): Promise<CacheApi.Duckling> {
        const duckling = await cacheService.fetchDuckling(ducklingId);

        return this.injectFields(duckling);
    }
}

const ducklingsService = new DucklingsService();

export default ducklingsService;
