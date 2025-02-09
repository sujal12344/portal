import type { Nft } from '../../../cache-common/models';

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
    ducksWithSameGenotype: number;
    ducksWithSameGenesTemplate: number;
    excluded: boolean;
    productivity?: number;
    basePower?: number;
    veggBasePower?: number;
    farmingPower?: number;
    veggFarmingPower?: number;
    isMirroredBreedable?: boolean;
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
    turtlesWithSameGenotype: number;
    turtlesWithSameGenesTemplate: number;
    excluded: boolean;
    productivity?: number;
    basePower?: number;
}

export interface MutantProps {
    assetId: string;
    genotype: string;
    genesTemplate: string;
    generation: string;
    description: string;
    color: string;
    issueNumber: number;
    achievements: string[];
    parents: string[];
    mutantsWithSameGenotype: number;
    mutantsWithSameGenesTemplate: number;
    excluded: boolean;
    productivity?: number;
    basePower?: number;
    farmingPower?: number;
}

export interface CanineProps {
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
    caninesWithSameGenotype: number;
    caninesWithSameGenesTemplate: number;
    excluded: boolean;
    productivity?: number;
    basePower?: number;
    farmingPower?: number;
}

export interface FelineProps {
    assetId: string;
    genotype: string;
    genesTemplate: string;
    generation: string;
    color: string;
    issueNumber: number;
    achievements: string[];
    parents: string[];
    offspring?: string;
    felinesWithSameGenotype: number;
    felinesWithSameGenesTemplate: number;
    excluded: boolean;
    productivity?: number;
    basePower?: number;
    farmingPower?: number;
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

export interface MutantEntity extends NftEntity, MutantProps {
    auction: AuctionEntity;
    connections: ConnectionEntity[];
    locks: NftLockEntity[];
}

export interface MutantEntityProperPagination {
    data: MutantEntity[];
    metadata: Metadata[];
}
export interface CanineEntity extends NftEntity, CanineProps {
    auction: AuctionEntity;
    connections: ConnectionEntity[];
    locks: NftLockEntity[];
}

export interface CanineEntityProperPagination {
    data: CanineEntity[];
    metadata: Metadata[];
}
export interface FelineEntity extends NftEntity, FelineProps {
    auction: AuctionEntity;
    connections: ConnectionEntity[];
    locks: NftLockEntity[];
}

export interface FelineEntityProperPagination {
    data: FelineEntity[];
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
    oldRarity: number;
    rarity: number;
    canBreed: boolean;
    exists: boolean;
}
