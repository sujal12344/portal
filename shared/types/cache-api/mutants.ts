import { Pagination } from '../api';
import { Auction } from './auctions';
import { CommonNft, Connection, Lock } from './common';

export interface Mutant extends CommonNft {
    oldRarity: number;
    rarity: number;
    canBreed: boolean;
    offspring?: string;
    name: `MTNT-${string}`;
    type: 'MTNT';
    description: string;
    issueNumber: number;
    achievements: string[];
    parents: string[];
    exists: boolean;
    auction: Auction;
    connections: Connection[];
    locks: Lock[];
}

export interface UserMutantsFilters extends Pagination {
    on?: addressId | addressId[];
    unlocked?: boolean;
}
