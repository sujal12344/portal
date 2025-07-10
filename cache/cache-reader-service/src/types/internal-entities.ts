import type { Nft, TransactionDetails } from '../../../cache-common/models';

export interface BidEntity {
    bidId: string;
    amount: number;
    auctionId: string;
    author: string;
    status: string;
}

export interface AuctionEntity {
    auctionId: string;
    assetId: string;
    bids: BidEntity[];
    currency: string;
    description: string;
    instantPrice: number;
    startPrice: number;
    startedAt: number;
    status: string;
}

export interface AuctionEntityProperPagination {
    data: AuctionEntity[];
    metadata: Metadata[];
}

export interface ConnectionEntity {
    duckId: string;
    assetId: string;
    type: string;
    boostValue: number;
    item: Nft;
}

interface NftLockEntity {
    assetId: string;
    dApp: string;
    lockedTill?: number | null;
    unlockedTill?: number | null;
}

export interface NftEntity {
    assetId: string;
    issueHeight: number;
    createdAt: Date;
    issuer: string;
    name: string;
    originTransactionId: string;
    type: string;
    owner: string;
}

export interface DuckProps {
    assetId: string;
    genotype: string;
    genesTemplate: string;
    generation: string;
    color: string;
    issueNumber: number;
    achievements: string[];
    parents: string[];
    offspring?: string;
    grownFrom?: string;
    animalWithSameGenotype: number;
    animalWithSameGenesTemplate: number;
    excluded: boolean;
    productivity?: number;
    basePower?: number;
    veggBasePower?: number;
    farmingPower?: number;
    veggFarmingPower?: number;
    canBreed: boolean;
}

export interface TurtleProps {
    assetId: string;
    genotype: string;
    genesTemplate: string;
    generation: string;
    color: string;
    issueNumber: number;
    achievements: string[];
    parents: string[];
    offspring?: string;
    animalWithSameGenotype: number;
    animalWithSameGenesTemplate: number;
    excluded: boolean;
    productivity?: number;
    basePower?: number;
    canBreed: boolean;
}

export interface AnimalProps {
    assetId: string;
    genotype: string;
    genesTemplate: string;
    generation: string;
    description: string;
    color: string;
    issueNumber: number;
    achievements: string[];
    parents: string[];
    offspring?: string;
    animalWithSameGenotype: number;
    animalWithSameGenesTemplate: number;
    excluded: boolean;
    productivity?: number;
    basePower?: number;
    farmingPower?: number;
    canBreed: boolean;
}

export interface Metadata {
    totalCount: number;
}

export interface DuckEntity extends NftEntity, DuckProps {
    auction: AuctionEntity;
    connections: ConnectionEntity[];
    locks: NftLockEntity[];
}

export interface DuckEntityProperPagination {
    data: DuckEntity[];
    metadata: Metadata[];
}

export interface TurtleEntity extends NftEntity, TurtleProps {
    auction: AuctionEntity;
    connections: ConnectionEntity[];
    locks: NftLockEntity[];
}

export interface TurtleEntityProperPagination {
    data: TurtleEntity[];
    metadata: Metadata[];
}

export interface AnimalEntity extends NftEntity, AnimalProps {
    auction: AuctionEntity;
    connections: ConnectionEntity[];
    locks: NftLockEntity[];
}
export interface AnimalEntityProperPagination {
    data: AnimalEntity[];
    metadata: Metadata[];
}

export interface FaultyDucklingEntity {
    _id: string;
    ducklings: string[];
}
export interface DucklingEntity extends NftEntity {
    level: number;
    blacklisted: boolean;
    grownByTx?: string;
    generation: string;
    fedSpice?: number;
    feedNeeded?: number;
    startPercentage: number;
    issuedByFeedCall: boolean;
}

export interface DucklingEntityProperPagination {
    data: DucklingEntity[];
    metadata: Metadata[];
}

export interface MantleEntity extends NftEntity {
    level: number;
    auction?: AuctionEntity;
    connection?: ConnectionEntity;
    locks: NftLockEntity[];
}

export interface AccessItemEntity extends NftEntity {
    connection?: ConnectionEntity;
    locks: NftLockEntity[];
}

export interface ArtefactEntity extends NftEntity {
    auction?: AuctionEntity;
    connection?: ConnectionEntity;
    locks: NftLockEntity[];
}

export type ItemEntity = MantleEntity | AccessItemEntity | ArtefactEntity;

export interface ItemEntityProperPagination {
    data: ItemEntity[];
    metadata: Metadata[];
}

export interface MantleEntityProperPagination {
    data: MantleEntity[];
    metadata: Metadata[];
}

export type RentalDuck = {
    assetId: string;
    color: string;
    dailyLimit: number;
    eggProduction: number;
    excluded: boolean;
    generation: string;
    genotype: string;
    issueHeight: number;
    issuer: string;
    lockDuration: number;
    lockedAt: string;
    name: string;
    offspring: string;
    originTransactionId: string;
    owner: string;
    rewardRatio: number;
    totalCapacity: number;
    type: string;
};

export interface RentalDuckProperPagination {
    data: RentalDuck[];
    metadata: Metadata[];
}

export interface FarmStats {
    huntRarity: number;
    rarity: number;
    canBreed: boolean;
    exists: boolean;
}

export interface TransactionDetailsProperPagination {
    data: TransactionDetails[];
    metadata: Metadata[];
}
