import { Nft, NftLocks } from './ducks';

export interface AnimalConnection {
    animalId: string;
    assetId: string;
    type: string;
    boostValue: number;
    item: Nft;
}

export interface ITurtleDetailsV2 {
    assetId: string;
    canBreed: boolean;
    offspring: string | null;
    parents: string[];
    issueNumber: number;
    // auction?: AuctionData;
    achievements: string[];
    grownFrom: string | null;
    genotype: string;
    issueHeight: number;
    createdAt: string;
    issuer: string;
    name: string;
    originTransactionId: string;
    type: string;
    owner: string;
    exists: boolean;
    connections: AnimalConnection[];
    locks: NftLocks[];
    farmingParams?: {
        withdrawnAmount?: number;
        lastCheckFarmedAmount?: number; // could have some props that turtles don't use here
        globalFarmingPower?: number;
        stakedBefore?: boolean;
        toClaim?: number;
        claimed?: number;
    };
    eggProduction?: string;
    basePower: number;
    farmingPower: number;
}
