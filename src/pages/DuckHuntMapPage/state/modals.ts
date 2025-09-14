import { atom, selector } from 'recoil';

export const isBoosterModalOpenAtom = atom({
    key: 'duck-hunt.modals.booster',
    default: false,
});

export const isEggsModalOpenAtom = atom({
    key: 'duck-hunt.modals.eggs',
    default: false,
});

export const isAnyModalOpenSelector = selector({
    key: 'duck-hunt.modals.any',
    get: ({ get }) => {
        return get(isBoosterModalOpenAtom) || get(isEggsModalOpenAtom);
    },
});

export const isAnyModalOpenAtom = atom({
    key: 'duck-hunt.modals.any-atom',
    default: false,
    effects: [
        ({ setSelf, onSet }) => {
            onSet((newValue) => {
                setSelf(newValue);
            });
        },
    ],
});
