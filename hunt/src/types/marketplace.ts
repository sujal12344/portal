interface CachedMarketplaceBid {
    amount: number;
    author: string;
    status: string;
}

interface CachedMarketplaceAuction {
    auctionId: string;
    assetId: string;
    highestBid: number;
    bids?: Record<string, CachedMarketplaceBid>;
    eggSell: boolean;
    description: string;
    instantPrice: number;
    owner: string;
    startPrice: number;
    startedAt: number;
    status: string;
}

interface DuckStrategy {
    collection: boolean;
    buyback: number;
    duckWarsCards: string[];
    estBuyback: number;
    estReward: number;
    farming?: {
        userHasCurrentColorPerch: boolean;
        farmingPower: number;
        price: number;
        priceWithPerch: number;
    };
    duckHunt?: {
        eggsPerDay: number;
        total: string;
    };
}

export interface CachedMarketplaceDuck {
    assetId: string;
    issueHeight: number;
    issueTimestamp: number;
    issuer: string;
    issuerPublicKey: string;
    name: string;
    description: string;
    decimals: number;
    reissuable: boolean;
    quantity: number;
    scripted: boolean;
    //eslint-disable-next-line @typescript-eslint/no-explicit-any
    minSponsoredAssetFee: any;
    originTransactionId: string;
    canBreed: boolean;
    ducksWithSameGenesAndColor: number;
    ducksWithSameGenesAndOrder: number;
    ducksWithSameGenes: number;
    rarity: number;
    globalFarmingPower: number;
    eggProduction: string;
    achievements: {
        a: string[];
        n: number;
    };
    auctionId: string;
    auction: CachedMarketplaceAuction;
    strategy: DuckStrategy;
}

export interface CachedMarketplaceItem {
    assetId: string;
    issueHeight: number;
    issueTimestamp: number;
    issuer: string;
    issuerPublicKey: string;
    name: string;
    description: string;
    decimals: number;
    reissuable: boolean;
    quantity: number;
    scripted: boolean;

    //eslint-disable-next-line @typescript-eslint/no-explicit-any
    minSponsoredAssetFee: any;
    originTransactionId: string;
    type: string;
    id: string;
    owner: string;
    title: string;
    onSale: boolean;
    isArtefact: boolean;
    auctionId: string;
    auction: CachedMarketplaceAuction;
}

export interface CachedMarketplace {
    _id: string;
    ducks: CachedMarketplaceDuck[];
    updatedAt: string;
    __v: number;
    items: CachedMarketplaceItem[];
}

export interface MarketplaceDuck extends CachedMarketplaceDuck {
    huntTotalCapacity: number;
    huntDailyCapacity: number;
    huntPower: number;
    productivity?: number;
}
