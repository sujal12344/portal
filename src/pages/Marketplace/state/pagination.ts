import { atom } from 'recoil';

export type Pagination = {
    page: number;
};

const paginationAtom = atom<Pagination>({
    key: 'marketplace.pagination',
    default: { page: 1 },
});

export default paginationAtom;
