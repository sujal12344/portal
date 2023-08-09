import type { ContractIntegerData, ContractStringData, ContractBooleanData } from '../../types';

export type TotalLastCheckInterest = ContractIntegerData<'total_lastCheckInterest'>;
export type TotalFarmingPower = ContractIntegerData<'total_farmingPower'>;
export type TotalLastCheckInterestHeight = ContractIntegerData<'total_lastCheckInterestHeight'>;

export type Owner = ContractStringData<`asset_${turtleId}_owner`, addressId>;

export type FarmingPower = ContractIntegerData<`address_${addressId}_asset_${turtleId}_farmingPower`>;
export type LastCheckFarmedAmount = ContractIntegerData<`address_${addressId}_asset_${turtleId}_lastCheckFarmedAmount`>;
export type LastCheckInterest = ContractIntegerData<`address_${addressId}_asset_${turtleId}_lastCheckInterest`>;
export type WithdrawnAmount = ContractIntegerData<`address_${addressId}_asset_${turtleId}_withdrawnAmount`>;
export type WithoutPerch = ContractBooleanData<`address_${addressId}_asset_${turtleId}_without_perch`>;
export type PerchColor = ContractStringData<`address_${addressId}_asset_${turtleId}_perchColor`>;

export type FarmingEntries =
    | FarmingPower
    | LastCheckFarmedAmount
    | LastCheckInterest
    | WithdrawnAmount
    | PerchColor
    | WithoutPerch;
export type FarmingGlobals = TotalLastCheckInterest | TotalFarmingPower | TotalLastCheckInterestHeight;
