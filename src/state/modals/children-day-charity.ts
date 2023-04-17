import { atom } from 'recoil';

// eslint-disable-next-line import/prefer-default-export
export const visibilityAtom = atom<boolean>({
    key: 'modals.children-day-charity',
    default: false,
});
