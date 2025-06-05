import { atom } from 'recoil';

import type { HuntDuck, HuntEgg } from '$shared/types';

export const eggIsNearAtom = atom<boolean>({
    key: 'duck-hunt.egg.is-near',
    default: false,
});

export const nearestEggAtom = atom<HuntEgg | null>({
    key: 'duck-hunt.egg.nearest',
    default: null,
});

export const mapLoadedAtom = atom<boolean>({
    key: 'duck-hunt.map.loaded',
    default: false,
});

export const currentBottomDialogAtom = atom<'egg' | 'duck' | 'boosters' | null>({
    key: 'duck-hunt.map.current-bottom-dialog',
    default: null,
});

export const selectedEggIdAtom = atom<string | null>({
    key: 'duck-hunt.map.selected-egg-id',
    default: null,
});

export const selectedDuckAtom = atom<HuntDuck | null>({
    key: 'duck-hunt.map.selected-duck',
    default: null,
});

export const ropedEggAtom = atom<HuntEgg | null>({
    key: 'duck-hunt.egg.roped',
    default: null,
});

export const isAccountBlockedAtom = atom<boolean | null>({
    key: 'duck-hunt.account.blocked',
    default: false,
});

export const goldenEggsToShownAtom = atom<number>({
    key: 'duck-hunt-golden-eggs-to-shown',
    default: 10,
});
export const purpleEggsToShownAtom = atom<number>({
    key: 'duck-hunt-purple-eggs-to-shown',
    default: 10,
});
