import { atom } from 'recoil';

export const cosmeticItemsUpdatingAtom = atom<boolean>({
    key: 'cosmetic_items.updating',
    default: false,
});
