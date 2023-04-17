import { atom } from 'recoil';

import type { HuntReward } from '$shared/types';

export const rewardAtom = atom<HuntReward | null>({
    key: 'duck-hunt.egg.reward',
    default: null,
});

export const rewardErrorAtom = atom<{ message: string } | null>({
    key: 'duck-hunt.reward.error',
    default: null,
});
