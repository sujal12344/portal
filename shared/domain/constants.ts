import type { Addresses, Assets, EthereumVars } from '../constants';
import { ADDRESS, ASSET, ETHEREUM_VARS } from '../constants';
import BiMap from '../structures/BiMap';
import { getEnv } from '../utils';
import { ETHEREUM_ASSETS } from '../constants';
import { EthereumAssets } from '$shared/constants/assets';
import { UNITS_ADDRESS, UnitsAddresses } from '$shared/constants/addresses';

export const getAssetID = (assetName: keyof Assets): string => ASSET[getEnv().toUpperCase()][assetName];

export const getAddress = (addressName: keyof Addresses): string => ADDRESS[getEnv().toUpperCase()][addressName];

export const getEthVars = (key: keyof EthereumVars): string => ETHEREUM_VARS[getEnv().toUpperCase()][key];

export const getEthAdress = (addressName: keyof UnitsAddresses): string =>
    UNITS_ADDRESS[getEnv().toUpperCase()][addressName];

export const getEthToken = (assetName: keyof EthereumAssets): string =>
    ETHEREUM_ASSETS[getEnv().toUpperCase()][assetName];

export const ASSETS_BIMAP = new BiMap<keyof Assets, string>(ASSET[getEnv().toUpperCase()]);

export const getAssetNameById = (assetId: string): keyof Assets | '' => {
    const assets = Object.entries(ASSET[getEnv().toUpperCase()]);
    const asset = assets.find((asset) => asset[1] === assetId);
    return asset ? (asset[0] as keyof Assets) : '';
};
