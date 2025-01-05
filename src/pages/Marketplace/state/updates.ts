import { atom } from 'recoil';

// eslint-disable-next-line import/prefer-default-export
export const cosmeticItemsUpdatingAtom = atom<boolean>({
    key: 'marketplace.cosmetic_items.updating',
    default: false,
});
