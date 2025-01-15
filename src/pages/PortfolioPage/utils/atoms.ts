import { atom } from 'recoil';

import { AllAnimalProps, AnimalType } from '$shared/types/animals';
import { ModalConfigsFilterActions, PortfolioTabs, PortfolioType } from '$/pages/PortfolioPage/utils/types';

type PortfolioAnimalModalConfigsAtomProps = {
    queryBy: AnimalType | 'ALL-CLASSES' | PortfolioTabs.ITEM;
    filterAction?: ModalConfigsFilterActions;
    unlocked: boolean;
    itemProperties?: any;
    itemId?: string;
    itemName?: string;
};

export const propsFilterAtom = atom({
    key: 'props-filter.item',
    default: new URLSearchParams(),
});
export const sortedFilterAtom = atom<{ sort: string; ascending: 1 | -1 }>({
    key: 'sorted-filter.item',
    default: { sort: '', ascending: -1 },
});
export const lockedFilterAtom = atom<string | undefined>({
    key: 'locked-filter.item',
    default: undefined,
});
export const nftsAtom = atom<unknown>({
    key: 'all-class-nfts',
    default: [],
});
export const previousNftTypeAtom = atom<PortfolioType | ''>({
    key: 'previous-nft-type',
    default: '',
});
export const claimedNftsIdAtom = atom({
    key: 'claimed-nfts-portfolio-id',
    default: '',
});
export const portfolioModalAtom = atom({
    key: 'handle-portfolio-modal',
    default: false,
});
export const portfolioMoreModalAtom = atom({
    key: 'handle-portfolio-more-modal',
    default: false,
});
export const portfolioAnimalModalConfigsAtom = atom<PortfolioAnimalModalConfigsAtomProps>({
    key: 'handle-portfolio-modal-configs',
    default: {
        queryBy: '' as AnimalType,
        filterAction: undefined,
        unlocked: false,
        itemProperties: undefined,
        itemId: undefined,
        itemName: undefined,
    },
});
export const portfolioArtefactsModalConfigsAtom = atom({
    key: 'handle-portfolio-modal',
    default: false,
});
