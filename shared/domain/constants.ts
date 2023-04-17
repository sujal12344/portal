import type { Assets, Addresses, EthereumVars } from '../constants';
import { ASSET, ADDRESS, ETHEREUM_VARS } from '../constants';
import BiMap from '../structures/BiMap';
import { getEnv } from '../utils';

export const getAssetID = (assetName: keyof Assets): string => ASSET[getEnv().toUpperCase()][assetName];

export const getAddress = (addressName: keyof Addresses): string => ADDRESS[getEnv().toUpperCase()][addressName];

export const getEthVariable = <N extends keyof EthereumVars>(name: N): EthereumVars[N] =>
    ETHEREUM_VARS[getEnv().toUpperCase()][name];

export const ASSETS_BIMAP = new BiMap<keyof Assets, string>(ASSET[getEnv().toUpperCase()]);
