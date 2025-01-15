import { generateDucklingName, getDucklingDescription } from '$shared/domain/ducks';
import type { CacheApi, Duckling, Sort } from '$shared/types';

import { getUrlToSVGWithTimeStamp, urlString } from '$shared/utils';
import { DeleteResult } from 'mongodb';
import { IMAGES_SERVICE_URL } from '../constants';
import DucklingPropsModel from '../models/mongo/temp/ducklings-props';
import NftOwnershipModel from '../models/mongo/temp/nft-ownerships';
import NftsModel, { assetIdData } from '../models/mongo/temp/nfts';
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

    protected injectPicture = <T extends { assetId: string; name?: string; growth?: number; feedNeeded?: number }>(
        duckling: T,
    ): T & { picture: string } => {
        const { assetId, name, growth, feedNeeded } = duckling;
        const timestamp = getUrlToSVGWithTimeStamp(assetId);
        return {
            ...duckling,
            picture: urlString(`${IMAGES_SERVICE_URL}/api/ducklings/${getUrlToSVGWithTimeStamp(assetId)}`, {
                timestamp,
                name,
                growth,
                feedNeeded,
            }),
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

    async fetchFaultyDuckling(): Promise<CacheApi.Paged<CacheApi.FaultyDuckling[]>> {
        const { data, pagination } = await cacheService.fetchFaultyDucklings();
        return {
            data,
            pagination,
        };
    }

    // TODO: MOVE THIS TO THE CACHE WRITER PROBABLY?
    async cleanFaultyDuckling(
        data: assetIdData,
    ): Promise<{ ownerShipDelete: DeleteResult; nftsModelDelete: DeleteResult; ducklingsPropsModel: DeleteResult }> {
        const assetId: string = data.assetId;
        const ownerShipDelete = await NftOwnershipModel.deleteOne({ assetId }).exec();
        const nftsModelDelete = await NftsModel.deleteOne({ assetId }).exec();
        const ducklingsPropsModel = await DucklingPropsModel.deleteOne({ assetId }).exec();
        return { ownerShipDelete, nftsModelDelete, ducklingsPropsModel };
    }
}

const ducklingsService = new DucklingsService();

export default ducklingsService;
