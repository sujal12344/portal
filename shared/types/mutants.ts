import { Assets } from '$shared/constants';
import { AnimalConnection } from './animals';
import { AssetDetails, NftLocks } from './assets';
import { AuctionData, AuctionDetails } from './auctions';
import { IFarmParamsMutant } from './farms';
import { MutantAchievements } from './scan';

export interface BreedingMutantParams {
    txId: txId;
    address: addressId;
    animalId: string;
    finishHeight: blocksHeight;
    status: 'BREEDING_STARTED' | 'BREEDING_FINISHED';
}

export interface IMuntantBreedingPrice {
    eggPrice: number;
    spicePrice: number;
}

export interface IWorldStatus {
    inHunt: boolean;
    inWars: boolean;
}

export interface IStatus {
    onFarming: boolean;
    onXmasStable: boolean;
    stakedOnDuckHouse: boolean;
    onSale: boolean;
}

export interface IMarketplaceParams {
    gameUnlockTime?: number;
}

export interface IExchangeStatus {
    inRental: boolean;
    inMarketplace: boolean;
}
export interface IFarmingParams {
    withdrawnAmount?: number;
    farmingPower?: number;
    lastCheckFarmedAmount?: number;
    globalFarmingPower?: number;
    stakedBefore?: boolean;
    toClaim?: number;
    claimed?: number;
}

export interface IMutantDetails {
    assetId: string;
    name: string;
    mutariumColor?: string;
    assetDetails: AssetDetails;
    achievements?: MutantAchievements;
    inWorlds?: IWorldStatus;
    status: IStatus;
    farmingData?: IFarmParamsMutant[];
    exchangeStatus?: IExchangeStatus;
    auction?: AuctionDetails;
    rarity?: number;
    issueNumber?: number;
    farmingPower?: number;
    generation?: string;
    canBreed?: boolean;
    genotype?: string;
    color?: string;
}

export interface IMutantDetailsV2 {
    assetId: string;
    rarity: number;
    canBreed: boolean;
    parents: string[];
    auction?: AuctionData;
    issueNumber: number;
    achievements: string[];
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
    basePower?: number;
    farmingPower?: number;
    farmingParams: MutantFarmingParamsProp;
    eggProduction?: string;
}

export type MutantFarmingParamsProp = { stakedBefore: boolean; estimatedFarmingPower?: number } & {
    [K in keyof Partial<Assets>]: MutantAssetsFarmingParams;
};

export type MutantFetchFarmingPowerProp = { stakedBefore: boolean; estimatedBasePower?: number } & {
    [K in keyof Partial<Assets>]: MutantAssetsFarmingParams;
};
export interface IMutantDetailsLocked extends IMutantDetailsV2 {
    onFarming?: boolean;
    onSale?: boolean;
}

export interface IMutantUserPageWithPagination {
    data: IMutantDetailsLocked[];
    pagination: {
        page: number;
        pageSize: number;
        totalSize: number;
    };
}

export interface MutantAssetsFarmingParams {
    globalFarmingPower: number;
    toClaim: number;
    globalInterest: number;
    assetInterest: number;
    claimed: number;
}

export interface IMutantParamsFromGenotype {
    genoType: string;
    generation: string;
    color: string;
    animalDetails: {
        image: string;
        name: string;
    };
    fullColor: string;
    generationName: string;
    bgColor: string;
    fullColorName: string;
    generationNumber: string;
}

export interface PossibleMutant {
    name: string;
    description: string;
    issuer: addressId;
    genotype: string;
    probability: number;
}

export type TTagsMutantData = {
    assetDetails?: AssetDetails;
    bgColor?: string;
    mutantNumber?: number | null;
    generationName?: string;
    generationNumber?: string;
    name?: string;
    farmingPower?: number;
    farmingColor?: string;
    withoutGeneration?: boolean;
};
