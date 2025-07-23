import type { FeatureKey } from '../types';

export interface LatLng {
    latitude: number;
    longitude: number;
}

export interface ITransactionData {
    id: string;
    timestamp: number;
}

/**
 * @deprecated old api
 */
export interface ApiDuck {
    assetId: string;
    issueHeight: number;
    issueTimestamp: number;
    issuer: string;
    issuerPublicKey: string;
    name: string;
    description: string;
    canBreed: boolean;
    ducksWithSameGenes: number;
    rarity: number;
    globalFarmingPower: number;
    eggProduction: string;
    achievements: {
        a: [];
        n: null;
    };
    unlockRequestAt?: Date;
    huntPower: number;
    owner: string;
    rentalDuck?: {
        rentedBy: string;
        owner: string;
    };
}

export interface ApiDuckV2 {
    assetId: string;
    huntRarity: number;
    rarity: number;
    canBreed: boolean;
    offSpring: string | undefined;
    parents: string[];
    issueNumber: number;
    achievements: string[];
    genotype: string;
    issueHeight: number;
    name: string;
    owner: string;
    locks: NftLocks[];
    huntPower: number | undefined;
    issueTimestamp: number | undefined;
    createdAt: number | undefined;
}

export interface ApiDuckEntity {
    entity: ApiDuckV2;
}

export interface IDuck {
    assetId: string;
    issueHeight: number;
    issueTimestamp: number;
    rarity: number;
    huntPower: number;
    name: string;
    canBreed: boolean;
    owner: string;
    currentLocation?: TLocation & WithLastUpdated;
    nextLocation?: TLocation & WithLastUpdated;
    unlockRequestAt?: Date;
    lastSeen: number;
    assetOwner?: string;
    locks?: NftLocks[];
}

export enum LocationTypesEnum {
    Point = 'Point',
    MultiPoint = 'MultiPoint',
}

export enum CheatReasonsEnum {
    BigSpeed = 'bigSpeed',
    NoPhotos = 'noPhotos',
    TooMuchTime = 'tooMuchTime',
    ZeroCoordinates = 'zeroCoordinates',
    FakeLocation = 'fakeLocation',
    OpenedEggWithoutVerification = 'openedEggWithoutVerification',
}

export type TLocation = {
    type: LocationTypesEnum;
    coordinates: readonly [number, number];
};

export type WithLastUpdated = {
    lastUpdated: Date;
};

export type TMultiPointLocation = {
    type: LocationTypesEnum.MultiPoint;
    coordinates: [[number, number]];
};

export type TUserLocation = {
    _id?: string;
    address: string;
    signature: string;
    location: TLocation;
    deviceId: string;

    meta?: TUserLocationMeta;
    distanceFromLast: number;
    speed: number;
    createdAt: Date;
};

export type TDuckLocation = {
    duckId: string;
    ownerAddress: string;
    currentLocation: TLocation;
    nextLocation: TLocation;
    ownerLocation: TLocation;
    createdAt: Date;
    blockchainHeight: number;
    direction: number;
    //eslint-disable-next-line @typescript-eslint/no-explicit-any
    meta: any;
};

export enum RewardTypesEnum {
    SPICE = '$SPICE',
    DUCK = 'DUCK',
    ITEM = 'ITEM',
}

export type TReward = {
    id?: string;
    type: RewardTypesEnum;
    amount: number;
    multiplier: number;
    referrerRewardAmount: number;
    meta?: object;
    receiverAddress?: string;
    receiverDeviceId?: string;
    paid: boolean;
    paymentDate?: Date;
    paymentTransactionId?: string;
    duckOwnerRewardAmount?: number;
    duckOwner?: string;
};

export interface IGoldenEgg {
    eggId: string;
    createdByDuckId: string;
    createdByDuckGenotype?: string;
    createdByUserAddress: string;
    createdAt: Date;
    validTill: Date;
    opened: boolean;
    openedByUserAddress?: string;
    referrerAddress?: string;
    openedByDeviceId?: string;
    openedEggLocation?: TLocation;
    openedUserLocation?: TLocation;
    location: TLocation;
    virtualLocations: Array<TLocation>;
    virtualLocationsMultiPoint: TMultiPointLocation;
    openedAt?: Date;
    reward?: TReward;
    own?: boolean;
    catchable?: boolean;
    marketing?: boolean;
    imageHasNoSalt?: boolean;
    ropeUsed?: boolean;
    ropedByUserAddress?: string;
    userAddressAttachedAt?: Date;
    blockedAt?: Date | null;

    tinsel?: boolean;
    freezedBy?: string;
}

export interface IDeletedEgg extends IGoldenEgg {
    reason: {
        cheaterAddress: string;
        count: number;
        detectedAt: string;
    };
}

export type TOpenEggRequest = {
    eggId: string;
    address: string;
    deviceId: string;
    signature: string;
    location: TLocation;
    createdAt?: Date;
};

export type IAppConfig = {
    id: string;
    name: string;
    //eslint-disable-next-line @typescript-eslint/no-explicit-any
    value: any;
    _lock: boolean;
};

export enum SocketMessageTypesEnum {
    Location = 'location',
    OpenEggRequest = 'openEggRequest',
}

export type TSocketMessage =
    | {
          type: SocketMessageTypesEnum.Location;
          data: TUserLocation;
      }
    | {
          type: SocketMessageTypesEnum.OpenEggRequest;
          data: TOpenEggRequest;
      };

export type WithUsedKey = {
    used: boolean;
};

export interface ICheat {
    userAddress?: string;
    deviceId?: string;
    reason: CheatReasonsEnum;
    //eslint-disable-next-line @typescript-eslint/no-explicit-any
    meta: any;
    submitted?: boolean;
    onTrial?: boolean;
}

export interface IDeviceAddress {
    userAddress: string;
    deviceId: string;
}

export interface ISettingsKeys {
    showMyDucks: boolean;
    theme?: 'halloween' | 'default';
}

export interface IUserSettings extends ISettingsKeys {
    userAddress: string;
    deviceId?: string;
}

export interface IAuthorization {
    signature?: string;
    publicKey?: string;
    timestamp?: string;
}

export enum RopeStatusEnum {
    Available = 'Available',
    ComeCloserToRope = 'ComeCloserToRope',
    NotAvailable = 'NotAvailable',
    Roped = 'Roped',
}

export interface IRopedEgg {
    amount: number;
    distance: number;
    ropeStatus: RopeStatusEnum;
}

export interface ILeaderboardItem {
    address: string;
    eggs: number;
    level: number;
    userName?: string;
}

export interface ILeaderboardParams {
    level?: number;
    limit?: number;
    socialNetwork?: string | null;
}

export interface IDateParams {
    from?: string;
    to?: string;
}

export interface IGetOpenedEggsProps extends IDateParams {
    userAddress?: string;
}

export interface ISocialNetwork {
    type: string;
    userId: string;
    userName: string;
    accessToken: string;
}

export interface IUser {
    address: string;
    deviceIds: string[];
    activatedSkills: string[];
    level: number;
    resetTimes: number;
    livenessVerification?: {
        lastVerifiedAt: Date;
        gesture: string;
    };
    gestureToVerify?: {
        createdAt: Date;
        gesture: string;
    };
    socials: ISocialNetwork[];
}

export type SkillId = string;

export enum SkillType {
    Stealing = 'stealing',
    Hatching = 'hatching',
    Matnetism = 'magnetism',
}

export interface ILevelInfo {
    level: number;
    levelUpExp: number;
    totalExp: number;
}

export type SkillValues = {
    [SkillType.Hatching]: number;
    [SkillType.Matnetism]: number;
    [SkillType.Stealing]: number;
};

export enum EHuntEggRewardStatus {
    Pending = 'pending',
    Submitted = 'submitted',
    Paying = 'paying',
    FailedToPay = 'failedToPay',
    Paid = 'paid',
}

export interface IHuntEggReward {
    date: Date;
    paidEggs: string[];
    cheats: string[];
    status: EHuntEggRewardStatus;
    submittedAdminAddress: string;
}

export interface IHuntSkill {
    id: SkillId;
    skill: SkillType;
    position: readonly [number, number];
    bonus: number;
    refs: SkillId[];
    enabled: boolean;
}

export interface IOpenedEggsInfoByAddress {
    userAddress: string;
    count: number;
    reward: number;
    cheats: { submittedCheatsCount: number; userAddress: string }[];
    ducks: Array<{ count: number }>;
}

export interface IOpenedEggsStatsByDate {
    date: string;
    count: number;
    reward: number;
}

export interface IHuntSpecialEventReward {
    kind: 'UNIQUE' | 'COMMON';
    type: RewardTypesEnum;
    name: string;
    chance: 'TIME_DEPENDENT' | number;
}

export interface IHuntSpecialEvent {
    name: string;
    feature: FeatureKey;
    rewards: IHuntSpecialEventReward[];
}

export interface IHuntDiscountEntry {
    features: Array<'ROPE'>;
    amount: number;
    addresses: string[];
    since?: Date;
    until?: Date;
}

export type TUserLocationMeta = {
    speed30m: number;
};

export interface IAdmin {
    address: string;
}

export type IAppInfo = {
    appVersion?: string;
    platform?: string;
};

export type IHuntEggRewardItem = {
    name: string;
    type: RewardTypesEnum;
    nonRope: boolean;
    enabled: boolean;
};

export type IReferral = {
    address: string;
    referrer: string;
    earnings?: number;
    lastEarnings: number;
};

export type KnownReferrers = {
    address: string;
    trustworthy?: boolean;
};

export interface NftLocks {
    dApp: string;
    assetId: string;
    lockedTill: number | null;
}
