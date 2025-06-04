import type { ContractIntegerData, ContractStringData } from '../../types';

export type AccBoosterAddress = ContractStringData<'static_accBoosterAddress', addressId>;
export type AuctionsAddress = ContractStringData<'static_auctionsAddress', addressId>;
export type BabyDuckAddress = ContractStringData<'static_babyDuckAddress', addressId>;
export type BreederAddress = ContractStringData<'static_breederAddress', addressId>;
export type CfMasterAddress = ContractStringData<'static_cfMasterAddress', addressId>;
export type CouponsAddress = ContractStringData<'static_couponsAddress', addressId>;
export type DuckWrapper = ContractStringData<'static_duckWrapper', addressId>;
type EggAssetId = ContractStringData<'static_eggAssetId', assetId>;
type FarmingAddress = ContractStringData<'static_farmingAddress', addressId>;
type GameDappAddress = ContractStringData<'static_gameDappAddress', addressId>;
type IncubatorAddress = ContractStringData<'static_incubatorAddress', addressId>;
type ItemsAddress = ContractStringData<'static_itemsAddress', addressId>;
type Maintenance = ContractStringData<'static_maintenance'>;
type MarketPlaceProxyAddress = ContractStringData<'static_marketPlaceProxyAddress', addressId>;
type MarketplaceAddress = ContractStringData<'static_marketplaceAddress', addressId>;
type FeeAggregatorAddress = ContractStringData<'static_feeAggregator', addressId>;
type MarketPlaceFee = ContractIntegerData<'static_marketPlaceFee'>;
type MarketPlaceFeeArtefacts = ContractIntegerData<'static_marketPlaceFeeArtefacts'>;
type RebirthAddress = ContractStringData<'static_rebirthAddress', addressId>;
type RefContractAddress = ContractStringData<'static_refContractAddress', addressId>;
type SeaGateway = ContractStringData<'static_seaGateway', addressId>;
//export type SwopPromoAddress = ContractStringData<'static_swopPromoAddress', addressId>;
type TrustedContracts = ContractStringData<'static_trustedContracts'>;
type WearablesAddress = ContractStringData<'static_wearablesAddress', addressId>;
type DucklingPrice = ContractIntegerData<'static_ducklingPrice'>;
type ExtraFee = ContractIntegerData<'static_extraFee'>;
type PotionFee = ContractIntegerData<'static_potionFee'>;
type DuplicatorFee = ContractIntegerData<'static_duplicatorFee'>;
type ExtraFeeRemove = ContractIntegerData<'static_extraFeeRemove'>;
type TurtleIncubationFee = ContractIntegerData<'static_turtleIncubationFee'>;
type CanineIncubationFee = ContractIntegerData<'static_canineIncubationFee'>;
type FelineIncubationFee = ContractIntegerData<'static_felineIncubationFee'>;
type EagleIncubationFee = ContractIntegerData<'static_eagleIncubationFee'>;
type DuckRebirthAmount = ContractIntegerData<'static_duckRebirthAmount'>;
type TurtleSpiceRebirthPrice = ContractIntegerData<'static_turtleSpiceRebirthPrice'>;
type TurtleWavesRebirthPrice = ContractIntegerData<'static_turtleWavesRebirthPrice'>;
type TurtleEggRebirthPrice = ContractIntegerData<'static_turtleEggRebirthPrice'>;
type CanineWavesRebirthPrice = ContractIntegerData<'static_canineWavesRebirthPrice'>;
type FelinePeteRebirthPrice = ContractIntegerData<'static_felinePeteRebirthPrice'>;
type EagleRebirthPrice = ContractIntegerData<'static_eagleRebirthPrice'>;
type VeggPerchPrice = ContractIntegerData<'static_veggPerchFee'>;
type PerchPrice = ContractIntegerData<'static_perchFee'>;
type BeachPrice = ContractIntegerData<'static_turtleBeachFee'>;
export type MutariumPrice = ContractIntegerData<'static_mutariumFee'>;
export type PerchPriceCanine = ContractIntegerData<'static_caninePerchFee'>;
export type PerchPriceFeline = ContractIntegerData<'static_felinePerchFee'>;
export type PerchPriceEagle = ContractIntegerData<'static_eaglePerchFee'>;
export type AllData =
    | AccBoosterAddress
    | AuctionsAddress
    | BabyDuckAddress
    | BreederAddress
    | CfMasterAddress
    | CouponsAddress
    | DuckWrapper
    | EggAssetId
    | FarmingAddress
    | GameDappAddress
    | IncubatorAddress
    | ItemsAddress
    | Maintenance
    | MarketPlaceProxyAddress
    | MarketplaceAddress
    | FeeAggregatorAddress
    | MarketPlaceFee
    | MarketPlaceFeeArtefacts
    | RebirthAddress
    | RefContractAddress
    | SeaGateway
    //    | SwopPromoAddress
    | TrustedContracts
    | WearablesAddress
    | DucklingPrice
    | ExtraFee
    | PotionFee
    | DuplicatorFee
    | ExtraFeeRemove
    | TurtleIncubationFee
    | CanineIncubationFee
    | FelineIncubationFee
    | EagleIncubationFee
    | DuckRebirthAmount
    | TurtleSpiceRebirthPrice
    | TurtleWavesRebirthPrice
    | TurtleEggRebirthPrice
    | CanineWavesRebirthPrice
    | FelinePeteRebirthPrice
    | EagleRebirthPrice
    | VeggPerchPrice
    | PerchPrice
    | BeachPrice
    | MutariumPrice
    | PerchPriceCanine
    | PerchPriceFeline
    | PerchPriceEagle;

type GetKey<T> = T extends `static_${infer K}` ? K : never;

export type AllDataMap = { [T in AllData as GetKey<T['key']>]: T['value'] };

export type StaticKey = keyof AllDataMap;
