import { getAddress } from '$shared/domain/constants';
import { CacheApi } from '$shared/types';

const MUTANT_STAKING_DAPP_ADDRESS = getAddress('MUTANT_STAKING_DAPP_ADDRESS');

const FARMING_SCS = [MUTANT_STAKING_DAPP_ADDRESS];

export const getMutantColor = (mutant: { description: string }): string =>
    mutant.description.split('-')[2].split('')[1];

export const onFarmingMutants = ({ locks }: { locks: CacheApi.Lock[] }): boolean =>
    locks.some(({ dApp }) => FARMING_SCS.includes(dApp));
