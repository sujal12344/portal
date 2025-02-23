import type { ContractIntegerData, ContractStringData } from '../../types';

type AssetId = ContractStringData<`address_${addressId}_initTx_${txId}_assetId`, assetId>;
type FinishBlock = ContractIntegerData<`address_${addressId}_initTx_${txId}_finishBlock`>;
type Result = ContractStringData<`address_${addressId}_initTx_${txId}_result`, '' | assetId>;
type Status = ContractStringData<`address_${addressId}_initTx_${txId}_status`, 'open' | 'finish'>;
type Win0 = ContractStringData<`address_${addressId}_initTx_${txId}_win`, '' | string>;
type Win1 = ContractStringData<`address_${addressId}_initTx_${txId}_win`, '' | string>;
type Win2 = ContractStringData<`address_${addressId}_initTx_${txId}_win`, '' | string>;
type Win3 = ContractStringData<`address_${addressId}_initTx_${txId}_win`, '' | string>;
type Win4 = ContractStringData<`address_${addressId}_initTx_${txId}_win`, '' | string>;
type Win5 = ContractStringData<`address_${addressId}_initTx_${txId}_win`, '' | string>;

export type ShakeItTxParams = AssetId | FinishBlock | Result | Status | Win0 | Win1 | Win2 | Win3 | Win4 | Win5;
