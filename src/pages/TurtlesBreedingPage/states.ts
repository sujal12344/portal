import { atom } from 'recoil';

import type { Duckling, ITurtlesDetails } from '$shared/types';

export const firstSelectedTurtleAtom = atom<ITurtlesDetails | null>({
    key: 'turtles_breeding.first-selected-turtle',
    default: null,
});

export const secondSelectedTurtleAtom = atom<ITurtlesDetails | null>({
    key: 'turtles_breeding.second-selected-turtle',
    default: null,
});

export const firstSelectionModalOpenedAtom = atom<boolean>({
    key: 'turtles_breeding.first-selection-modal-opened',
    default: false,
});

export const secondSelectionModalOpenedAtom = atom<boolean>({
    key: 'turtles_breeding.second-selection-modal-opened',
    default: false,
});

export const bornDucklingAtom = atom<Duckling | null>({
    key: 'turtles_breeding.born-duckling',
    default: null,
});
