import { atom } from 'recoil';

import type { AsyncState } from '$/constants/state';
import { ASYNC_STATE } from '$/constants/state';

export const balancesState = atom<AsyncState>({
    key: 'balance.state',
    default: ASYNC_STATE.INITIAL,
});
