import type { Pagination } from '../api';
import type { CommonNft, Connection, Lock } from './common';
import type { Auction } from './auctions';

export interface Turtle extends CommonNft {
    oldRarity: number;
    rarity: number;
    canBreed: boolean;
    offspring?: turtleId;
    name: `TRTL-${string}-${string}`;
    type: 'TRTL';
    issueNumber: number;
    achievements: string[];
    parents: turtleId[];
    exists: boolean;
    auction: Auction;
    connections: Connection[];
    locks: Lock[];
}

export interface TurtlesFilters extends Pagination {
    canBreed?: boolean;
}

export interface UserTurtlesFilters extends Pagination {
    on?: addressId | addressId[];
    unlocked?: boolean;
}
