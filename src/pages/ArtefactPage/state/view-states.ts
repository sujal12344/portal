import { atom } from 'recoil';

export const isAuctionPanelOpenedAtom = atom({
    key: 'artefact-page.view.is-auction-panel-opened',
    default: false,
});

export const isPlaceBidPanelOpenedAtom = atom({
    key: 'artefact-page.view.is-place-bid-panel-opened',
    default: false,
});

export const sellForEggAtom = atom({
    key: 'artefact-page.view.sell-for-egg',
    default: false,
});

export const disabledFormAtom = atom({
    key: 'artefact-page.view.disabled-form',
    default: false,
});

export const disabledBidPriceAtom = atom({
    key: 'artefact-page.view.disabled-bid-price',
    default: false,
});

export const disabledInstantBuyBtnAtom = atom({
    key: 'artefact-page.view.disabled-instant-buy-btn',
    default: false,
});

export const disabledCancelAuctionBtnAtom = atom({
    key: 'artefact-page.view.disabled-cancel-auction-btn',
    default: false,
});

export const disabledCancelBidAtom = atom({
    key: 'artefact-page.view.disabled-cancel-bid',
    default: false,
});

export const isDuckToDressModalOpened = atom({
    key: 'artefact-page.view.is.duck-modal-opened',
    default: false,
});
