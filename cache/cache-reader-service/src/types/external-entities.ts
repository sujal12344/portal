import { Nft } from '../../../cache-common/models';
import { PortfolioClassRoutesNames } from '../../../cache-common/types';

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

export interface ArtefactEntity extends NftEntity {
    auction?: AuctionEntity;
    connection?: ConnectionEntity;
    locks: NftLockEntity[];
}

export interface ConnectionEntity {
    duckId: string;
    assetId: string;
    type: string;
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
    oldRarity: number;
    rarity: number;
    canBreed: boolean;
    issueNumber: number;
    achievements: string[];
    parents: string[];
    genotype: string;
    offspring?: string;
    grownFrom?: string;
    productivity?: number;
    basePower?: number;
    veggBasePower?: number;
    farmingPower?: number;
    veggFarmingPower?: number;
}

export interface TurtleProps {
    assetId: string;
    canBreed: boolean;
    issueNumber: number;
    achievements: string[];
    parents: string[];
    genotype: string;
    offspring?: string;
    grownFrom?: string;
    productivity?: number;
    basePower?: number;
}

export interface MutantProps {
    assetId: string;
    oldRarity: number;
    rarity: number;
    issueNumber: number;
    achievements: string[];
    parents: string[];
    genotype: string;
    productivity?: number;
    basePower?: number;
    farmingPower?: number;
}

export interface AnimalProps {
    assetId: string;
    rarity: number;
    canBreed: boolean;
    issueNumber: number;
    achievements: string[];
    parents: string[];
    genotype: string;
    offspring?: string;
    grownFrom?: string;
    productivity?: number;
    basePower?: number;
    farmingPower?: number;
}

export interface DuckEntity extends NftEntity, DuckProps {
    exists: boolean;
    auction: AuctionEntity;
    connections: ConnectionEntity[];
    locks: NftLockEntity[];
}

export interface TurtleEntity extends NftEntity, TurtleProps {
    exists: boolean;
    auction: AuctionEntity;
    connections: ConnectionEntity[];
    locks: NftLockEntity[];
}

export interface MutantEntity extends NftEntity, MutantProps {
    exists: boolean;
    auction: AuctionEntity;
    connections: ConnectionEntity[];
    locks: NftLockEntity[];
}
export interface AnimalEntity extends NftEntity, AnimalProps {
    exists: boolean;
    auction: AuctionEntity;
    connections: ConnectionEntity[];
    locks: NftLockEntity[];
}

export interface DucklingEntity extends NftEntity {
    level: number;
    blacklisted: boolean;
    grown: boolean;
    growth: number;
    generation: string;
    fedSpice?: number;
    feedNeeded?: number;
    grownInto?: string;
    startPercentage: number;
    issuedByFeedCall: boolean;
}

export interface FarmStats {
    oldRarity: number;
    rarity: number;
    canBreed: boolean;
    exists: boolean;
}

export type HasAnimal = {
    [Key in (typeof PortfolioClassRoutesNames)[keyof typeof PortfolioClassRoutesNames]]: boolean;
};
