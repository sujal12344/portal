import { atom } from 'recoil';

export const cosmeticItemsUpdatingAtom = atom<boolean>({
    key: 'marketplace.cosmetic_items.updating',
    default: false,
});
