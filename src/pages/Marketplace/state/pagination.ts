import { atom } from 'recoil';

export type Pagination = {
    page: number;
};

const paginationAtom = atom<Pagination>({
    key: 'pagination',
    default: { page: 1 },
});

export default paginationAtom;
