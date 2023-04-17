import { atom } from 'recoil';

import { RentalSCStaticKeys } from '$shared/types/marketplaces';
import { EGG_DECIMALS } from '$shared/constants';
import { noop } from '$shared/utils';

import rentalDucksService from '$/services/api/rental-ducks';

import { MAX_REWARD_RATIO, MIN_REWARD_RATIO } from '../constants';

export const DEFAULT_KEYS = {
    initialRentSlotsCount: 5,
    minRewardPercentage: MIN_REWARD_RATIO,
    maxRewardPercentage: MAX_REWARD_RATIO,
    depositSteps: 0.5 * EGG_DECIMALS,
};

const getDefaultValuesFromSC = ({ setSelf }) => {
    rentalDucksService.getRentalSCStaticKeys().then(setSelf).catch(noop);
};

const staticKeysAtom = atom<RentalSCStaticKeys>({
    key: 'marketplace_rental.static_keys',
    default: DEFAULT_KEYS,
    effects: [getDefaultValuesFromSC],
});

export default staticKeysAtom;
