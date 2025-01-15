// import { getAddress } from '$shared/domain/constants';
import type { CacheApi } from '$shared/types';

import { assetIdAsFloat } from '../utils';

// const EAGLES_FARMING_DAPP = getAddress('EAGLES_FARMING_DAPP');

const FARMING_SCS = [
    /*EAGLES_FARMING_DAPP*/
];

export const getEagleParam = (id: string): string => (assetIdAsFloat(id) > 0.5 ? '1' : '2');

export const getEagleColor = (eagle: { name: string }): string => eagle.name.split('-')[2].split('')[1];

export const onFarmingEagles = ({ locks }: { locks: CacheApi.Lock[] }): boolean =>
    locks.some(({ dApp }) => FARMING_SCS.includes(dApp));
