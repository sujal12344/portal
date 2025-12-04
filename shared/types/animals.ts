import { getAddress } from '$shared/domain/constants';
import { Nft, NftLocks } from './assets';
import { AuctionData } from './auctions';
import { IDuckDetailsLocked } from './ducks';
import { IMutantDetailsLocked } from './mutants';
import { ITurtleDetailsLocked } from './turtles';

export type ContractAnimalType = 'duck' | 'turtle' | 'mutant' | 'cani' | 'felines' | 'eagles' | 'bulls';

export enum AnimalBreedingDataMatch {
    DUCK = 'duckling',
    TURTLE = 'turtle',
    CANINE = 'canine',
    FELINE = 'feline',
    EAGLE = 'eagle',
    BULL = 'bull',
}

export enum StakingItemName {
    DUCK = 'perches',
    TURTLE = 'beaches',
    CANINE = 'dockings',
    FELINE = 'battlegrounds',
    MUTANTS = 'mutariums',
    EAGLE = 'garages',
    BULL = 'stables',
}

export type AnimalTypeAcronyms = 'DUCK' | 'TRTL' | 'CANI' | 'FELI' | 'MTNT' | 'EAGL' | 'BULL';

/**
 * @deprecated Use `HatchingParams<animalId>` instead.
 */
export interface HatchingAnimalsParams {
    txId: txId;
    address: addressId;
    animalId: animalId;
    finishHeight: blocksHeight;
    status: 'HATCHING_STARTED' | 'HATCHING_FINISHED';
}

export interface HatchingParams<T = string> {
    txId: txId;
    address: addressId;
    itemId: T; // Could be duckId or animalId
    finishHeight: blocksHeight;
    status: 'HATCHING_STARTED' | 'HATCHING_FINISHED';
}

export type HatchingAnimalsParamsNew = HatchingParams<animalId>;

export enum AnimalType {
    DUCKS = 'DUCK',
    TURTLES = 'TURTLE',
    MUTANTS = 'MUTANT',
    CANINES = 'CANINE',
    FELINES = 'FELINE',
    EAGLES = 'EAGLE',
    BULLS = 'BULL',
}

type AnimalTypeProps = {
    acronym: AnimalTypeAcronyms;
    dapp: string;
    sc_call: ContractAnimalType;
    farmingAsset: string;
    stakeItem: string;
};

export interface AnimalProps {
    assetId: animalId;
    rarity: number;
    canBreed: boolean;
    issueNumber: number;
    achievements: string[];
    offspring?: animalId;
    parents?: animalId[];
    grownFrom?: animalId;
}

export const AnimalCalls: Record<AnimalType, AnimalTypeProps> = {
    [AnimalType.DUCKS]: {
        acronym: 'DUCK',
        dapp: getAddress('DUCK_INCUBATOR_DAPP'),
        sc_call: 'duck',
        farmingAsset: 'EGG',
        stakeItem: 'perches',
    },
    [AnimalType.TURTLES]: {
        acronym: 'TRTL',
        dapp: getAddress('TURTLES_INCUBATOR_DAPP'),
        sc_call: 'turtle',
        farmingAsset: 'SPICE',
        stakeItem: 'beaches',
    },
    [AnimalType.MUTANTS]: {
        acronym: 'MTNT',
        dapp: getAddress('MUTANTS_BREEDER_DAPP'),
        sc_call: 'mutant',
        farmingAsset: 'Rewards',
        stakeItem: 'mutariums',
    },
    [AnimalType.CANINES]: {
        acronym: 'CANI',
        dapp: getAddress('CANINES_INCUBATOR_DAPP'),
        sc_call: 'cani',
        farmingAsset: 'WAVES',
        stakeItem: 'dockings',
    },
    [AnimalType.FELINES]: {
        acronym: 'FELI',
        dapp: getAddress('FELINES_INCUBATOR_DAPP'),
        sc_call: 'felines',
        farmingAsset: 'PETE',
        stakeItem: 'battlegrounds',
    },
    [AnimalType.EAGLES]: {
        acronym: 'EAGL',
        dapp: getAddress('EAGLES_INCUBATOR_DAPP'),
        sc_call: 'eagles',
        farmingAsset: 'PUZZLE',
        stakeItem: 'garages',
    },
    [AnimalType.BULLS]: {
        acronym: 'BULL',
        dapp: getAddress('BULLS_INCUBATOR_DAPP'),
        sc_call: 'bulls',
        farmingAsset: 'WAVES',
        stakeItem: 'stables',
    },
};

/** @deprecated */
export interface IAnimalDetails {
    assetId: string;
    issueHeight: number;
    issueTimestamp: number;
    createdAt: Date;
    issuer: string;
    issuerPublicKey: string;
    name: string;
    description: string;
    decimals: number;
    reissuable: boolean;
    quantity: number;
    scripted: boolean;
    minSponsoredAssetFee;
    originTransactionId: string;
    type: string;
    id: string;
    owner: string;
    title: string;
    onSale: boolean;
    isArtefact: boolean;
    auction?: AnimalDetailsAuction;
    onFarming?: boolean;
    canBreed?: boolean;
    eggSell?: boolean;
    eggProduction?: string;
    basePower?: number;
    farmingParams?: {
        withdrawnAmount?: number;
        farmingPower?: number;
        lastCheckFarmedAmount?: number;
        globalFarmingPower?: number;
        stakedBefore?: boolean;
        toClaim?: number;
        claimed?: number;
    };
    gameUnlockTime?: number;
    instantPrice?: number;
    perchColor?: string;
    farmingPower: number;
    stakedOnDuckHouse?: assetId;
    startPrice?: number;
    toClaim?: number;
    inRental?: boolean;
    status?: string;
    achievements?: {
        a: string[];
        n: null | number;
    };
    rarity?: number;
    oldRarity?: number;
    issueNumber?: number;
    locks?: [
        {
            assetId: string;
            dApp: string;
        },
    ];
}

export interface IAnimalDetailsV2 {
    assetId: string;
    rarity: number;
    canBreed: boolean;
    offspring: string | null;
    parents: string[];
    auction?: AuctionData;
    issueNumber: number;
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
        estimatedFarmingPower?: number;
        lastCheckFarmedAmount?: number;
        globalFarmingPower?: number;
        stakedBefore?: boolean;
        toClaim?: number;
        claimed?: number;
    };
    eggProduction?: string;
    basePower?: number;
    veggBasePower?: number; // Maybe Ducks never will use this interface so we can remove it.
    farmingPower?: number;
}

export interface IAnimalDetailsLocked extends IAnimalDetailsV2 {
    onFarming?: boolean;
    onSale?: boolean;
    // TODO: check if rental is correct
    inRental?: boolean;
}

export interface IAnimalUserPageWithPagination {
    data: IAnimalDetailsLocked[];
    pagination: {
        page: number;
        pageSize: number;
        totalSize: number;
    };
}

export interface IAnimalsParamsFromGenotype {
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

export interface PossibleAnimal {
    name: string;
    issuer: addressId;
    genotype: string;
    probability: number;
}

export interface AnimalDetailsAuction {
    assetId: string;
    auctionId: string;
    bids: any[];
    currency: string;
    description: string;
    instantPrice: number;
    startPrice: number;
    startedAt: number;
    status: string;
}

export interface AnimalDetailsLock {
    dApp: string;
    assetId: string;
    lockedTill: string | null;
}

export interface AnimalDetailsFarmingParams {
    farmingPower: number;
    globalFarmingPower: number;
    stakedBefore: boolean;
}

export interface AnimalColorsProps {
    animalType: AnimalType;
    colors: {
        [key: string]: string;
    };
}

export interface AnimalConnection {
    animalId: string;
    assetId: string;
    type: string;
    boostValue: number;
    item: Nft;
}

export type AllAnimalProps = IAnimalDetailsLocked | IDuckDetailsLocked | ITurtleDetailsLocked | IMutantDetailsLocked;

export type UserPageAnimalsParamsProps<T> = { page?: number; size?: number; unlocked?: boolean; huntDetails?: T };
