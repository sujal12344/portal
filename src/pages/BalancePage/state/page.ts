import { atom } from 'recoil';

import type { AsyncState } from '$/constants/state';
import { ASYNC_STATE } from '$/constants/state';

// eslint-disable-next-line import/prefer-default-export
export const balancesState = atom<AsyncState>({
    key: 'balance.state',
    default: ASYNC_STATE.INITIAL,
});
