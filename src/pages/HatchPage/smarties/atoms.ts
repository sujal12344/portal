import { atom } from 'recoil';

export const hatchPageRefetchAtom = atom<string[]>({
    key: 'claimed-nfts-hatch-page-id',
    default: [],
});
