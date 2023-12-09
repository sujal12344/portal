import { headersJson } from '$shared/constants';
import { getAddress } from '$shared/domain/constants';
import { isAddress } from '$shared/domain/guards';
import CacheMap from '$shared/structures/CacheMap';
import { AssetDetails, AuctionDetails, HttpClient } from '$shared/types';
import { Auction } from '$shared/types/cache-api';
import { IPete, Pete } from '$shared/types/cache-api/pete';
import { urlString } from '$shared/utils';
import CommonAssetsService from '../assets/CommonAssetsService';
import CommonAuctionService from '../auction/CommonAuctionService';
import CommonHelperService from '../helper/CommonHelperService';

const PETE_DAPP_ADDRESS = getAddress('PETE_DAPP_ADDRESS');

abstract class CommonPeteService {
    abstract helperService: CommonHelperService;
    abstract IMAGES_SERVICE_URL: string;
    abstract API_URL: string;
    abstract assetsService: CommonAssetsService;
    abstract auctionService: CommonAuctionService;
    private peteCache = new CacheMap<addressId, Promise<any[]>>({ ttl: 10_000 });

    DAPP_ADDRESS = PETE_DAPP_ADDRESS;
    isPete = (issuer: string) => issuer === PETE_DAPP_ADDRESS;

    getAllPete = async (address: addressId): Promise<any> => {
        const allPete: any[] = [];
        const allItems = await this.helperService.getNftsOnAddress(address);
        const peteOnSale = await this.fetchLockedPeteForUsers(address);
        allPete.push(...allItems);
        allPete.push(...peteOnSale);
        const petes = allPete.filter((item) => this.isPete(item.issuer));

        if (petes.length === 0) {
            return [];
        }
        return petes;
    };

    fetchLockedPeteForUsers = async (address: string): Promise<any> => {
        const [nftsOnSale] = await Promise.all([await this.auctionService.fetchLockedNftForUser(address)]);
        const onSaleIds = nftsOnSale.map((kv) => kv.value).filter(Boolean);
        const [onSaleNfts] = await Promise.all([this.assetsService.fetchAssetsDetails(onSaleIds)]);
        return [
            ...onSaleNfts.map((item) =>
                this.formatPeteData({ assetDetails: item, owner: address, onSale: true, type: 'ART-PETE' }),
            ),
        ];
    };

    fetchPeteDetailsForAddress = async (address: string): Promise<IPete[]> => {
        if (!isAddress(address)) {
            return [];
        }

        return this.peteCache.getOr(address, async () => {
            const allNfts = await this.helperService.getNftsOnAddress(address);

            return allNfts.filter((item) => this.isPete(item.issuer));
        });
    };

    getItem = async (assetId): Promise<any> => {
        try {
            const { data } = await this.helperService.http.get<any>(
                urlString(`${this.API_URL}/v2/items/${assetId}`),
                headersJson,
            );

            if (data) {
                return data['entity'];
            }

            return [];
        } catch (error) {
            console.error('Error fetching item:', error);
            throw error;
        }
    };

    getPeteTags = (nft: IPete | undefined | null): string[] => {
        const tags: string[] = [];

        if (!nft) {
            return tags;
        }
        const { isStaked, owner, onSale } = nft;

        if (isStaked) {
            tags.push('is_active');
        }

        if (onSale) {
            tags.push('on_sale');
        }

        return tags;
    };

    getPeteDetails = async (nftId: string): Promise<any> => {
        const [assetDetails, onSale, itemDetails] = await Promise.all([
            this.assetsService.fetchAssetDetails<AssetDetails>(nftId),
            this.auctionService.isOnSale(nftId),
            this.getItem(nftId),
        ]);
        let auctionDetails: AuctionDetails | null | undefined;
        let owner: addressId | undefined;
        let isStaked = false;
        let createdAt = '';
        let auction: Auction | undefined;
        if (itemDetails) {
            owner = itemDetails.owner;
            auctionDetails = itemDetails.auctionDetails;
            createdAt = itemDetails.createdAt;
            if ('auction' in itemDetails) {
                auction = itemDetails.auction;
            }
        }
        if (onSale) {
            auctionDetails = await this.auctionService.fetchLastAuctionDetails(nftId);
            if (onSale) {
                auctionDetails = await this.auctionService.fetchLastAuctionDetails(nftId);
            }
            const originalName = assetDetails.name;
            const manipulateAssetDetails = { ...assetDetails, name: 'ART-PETE' };
            const peteDataFormated = this.formatPeteData({
                assetDetails: manipulateAssetDetails,
                owner: owner ?? (await this.helperService.getNftOwner(nftId)),
                auctionDetails,
                type: 'ART-PETE',
                onSale,
                title: originalName,
            });
            return { ...peteDataFormated, auction };
        }

        const peteDataFormated = this.formatPeteData({
            assetDetails,
            owner: owner ?? (await this.helperService.getNftOwner(nftId)),
            auctionDetails,
            type: 'ART-PETE',
            onSale,
        });

        return { ...peteDataFormated, auction };
    };

    getPeteAssetInfo = async (nftId: string): Promise<any> => {
        return this.assetsService.fetchAssetDetails<AssetDetails>(nftId);
    };

    getPeteImage = () => {
        const imgPete = `${this.IMAGES_SERVICE_URL}/api/images/DUCK-GGGGGGGG.svg`;
        return imgPete;
    };

    formatPeteData = ({
        assetDetails,
        auctionDetails = {},
        owner,
        type,
        onSale = false,
        isStaked = false,
    }: {
        assetDetails: AssetDetails;
        owner: string;
        type: string;
        onSale?: boolean;
        isStaked?: boolean;
        auctionDetails?: Partial<AuctionDetails> | null;
        title?: string;
    }): IPete => {
        return {
            ...assetDetails,
            name: assetDetails.name,
            onSale,
            owner,
            type,
            isStaked,
            ...auctionDetails,
        };
    };
}

export default CommonPeteService;
