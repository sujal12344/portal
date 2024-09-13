import type { Pagination } from '../api';
import type { CommonNft, Connection, Lock } from './common';
import type { Auction } from './auctions';

export interface Feline extends CommonNft {
    oldRarity: number;
    rarity: number;
    canBreed: boolean;
    offspring?: animalId;
    grownFrom?: animalId;
    name: `FELI-${string}-${string}`;
    type: 'FELI';
    issueNumber: number;
    achievements: string[];
    parents: animalId[];
    exists: boolean;
    auction: Auction;
    connections: Connection[];
    locks: Lock[];
    basePower?: number;
}

export interface EnrichedFeline extends Feline {
    farmingPower?: number;
    farmingParams: {
        estimatedFarmingPower?: number;
        globalFarmingPower: number;
        stakedBefore: boolean;
        toClaim: number;
        globalInterest: number;
        assetInterest: number;
        claimed: number;
    };
}

export interface FelinesFilters extends Pagination {
    canBreed?: boolean;
}

export interface UserFelinesFilters extends Pagination {
    on?: addressId | addressId[];
    unlocked?: boolean;
    rentedByMe?: boolean;
}
