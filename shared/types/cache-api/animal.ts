import type { Pagination } from '../api';
import type { Auction } from './auctions';
import type { CommonNft, Connection, Lock } from './common';

export interface Animal extends CommonNft {
    rarity: number;
    canBreed: boolean;
    offspring?: animalId;
    name: `${'CANI' | 'FELI' | 'EAGL'}-${string}-${string}`;
    type: 'CANI' | 'FELI' | 'EAGL';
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

export interface EnrichedAnimal extends Animal {
    farmingParams: {
        estimatedFarmingPower?: number;
        globalFarmingPower: number;
        stakedBefore: boolean;
        toClaim: number;
        globalInterest?: number;
        assetInterest?: number;
        claimed: number;
    };
}

export interface AnimalsFilters extends Pagination {
    canBreed?: boolean;
}

export interface UserAnimalsFilters extends Pagination {
    on?: addressId | addressId[];
    unlocked?: boolean;
    rentedByMe?: boolean;
    generation?: string;
    canBreed?: boolean;
}
