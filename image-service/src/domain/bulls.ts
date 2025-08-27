import { getAddress } from '$shared/domain/constants';
import type { CacheApi } from '$shared/types';

import { assetIdAsFloat } from '../utils';

const BULLS_FARMING_DAPP = getAddress('BULLS_FARMING_DAPP');

const FARMING_SCS = [BULLS_FARMING_DAPP];

export const getBullParam = (id: string): string => (assetIdAsFloat(id) > 0.5 ? '1' : '2');

export const getBullColor = (bull: { name: string }): string => bull.name.split('-')[2].split('')[1];

export const onFarmingBulls = ({ locks }: { locks: CacheApi.Lock[] }): boolean =>
    locks.some(({ dApp }) => FARMING_SCS.includes(dApp));
