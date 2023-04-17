import { atom } from 'recoil';

import type { Duckling, IDuckDetails } from '$shared/types';

export const firstSelectedDuckAtom = atom<IDuckDetails | null>({
    key: 'breeding.first-selected-duck',
    default: null,
});

export const secondSelectedDuckAtom = atom<IDuckDetails | null>({
    key: 'breeding.second-selected-duck',
    default: null,
});

export const firstSelectionModalOpenedAtom = atom<boolean>({
    key: 'breeding.first-selection-modal-opened',
    default: false,
});

export const secondSelectionModalOpenedAtom = atom<boolean>({
    key: 'breeding.second-selection-modal-opened',
    default: false,
});

export const bornDucklingAtom = atom<Duckling | null>({
    key: 'breeding.born-duckling',
    default: null,
});
