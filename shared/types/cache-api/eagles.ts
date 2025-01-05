import type { Pagination } from '../api';
import type { Auction } from './auctions';
import type { CommonNft, Connection, Lock } from './common';

export interface Eagle extends CommonNft {
    rarity: number;
    canBreed: boolean;
    offspring?: animalId;
    grownFrom?: animalId;
    name: `EAGL-${string}-${string}`;
    type: 'EAGL';
    issueNumber: number;
    achievements: string[];
    parents: animalId[];
    exists: boolean;
    auction: Auction;
    connections: Connection[];
    locks: Lock[];
    basePower?: number;
    farmingPower?: number;
}

export interface EnrichedEagle extends Eagle {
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

export interface EaglesFilters extends Pagination {
    canBreed?: boolean;
}

export interface UserEaglesFilters extends Pagination {
    on?: addressId | addressId[];
    unlocked?: boolean;
    rentedByMe?: boolean;
}
