import type { ContractStringData, ContractIntegerData, ContractBooleanData } from './contract-data';

export type HuntAccessItemAssetId = ContractStringData<`static_accessItemAssetId`>;
export type HuntAccessItemPrice = ContractIntegerData<`static_accessItemPrice`>;
export type HuntMinimumLockDuration = ContractIntegerData<`static_minLockDuration`>;
export type HuntBoosterItemAssetId = ContractStringData<`static_boosterBuyAssetId`>;

export type HuntAccessItemOwner = ContractStringData<`accessItem_${string}_owner`>;

export type HuntBoughtBoosterLevel = ContractIntegerData<`address_${string}_boughtBoosterLevel`>;
export type HuntLockedDuckStatus = ContractBooleanData<`address_${string}_lockedDuck_${string}_status`>;
export type HuntUserAccessItem = ContractStringData<`address_${string}_owning`>;
export type HuntBoughtItems = ContractIntegerData<`address_${string}_spotsBought`>;
export type HuntUsedItems = ContractIntegerData<`address_${string}_spotsBusy`>;

export type HuntDuckOwner = ContractStringData<`duck_${string}_owner`>;
export type HuntUnlockTime = ContractIntegerData<`duck_${string}_unlockTime`>;

export type HuntEntry =
    | HuntAccessItemAssetId
    | HuntAccessItemPrice
    | HuntMinimumLockDuration
    | HuntBoosterItemAssetId
    | HuntBoughtBoosterLevel
    | HuntAccessItemOwner
    | HuntLockedDuckStatus
    | HuntUserAccessItem
    | HuntBoughtItems
    | HuntUsedItems
    | HuntDuckOwner
    | HuntUnlockTime;
