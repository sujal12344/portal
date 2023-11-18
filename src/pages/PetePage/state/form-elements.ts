import { atom } from 'recoil';

export const initialPriceAtom = atom({
    key: 'artefact-page.form.initial-price',
    default: '',
});

export const initialPriceInvalidAtom = atom({
    key: 'artefact-page.form.initial-price-invalid-state',
    default: false,
});

export const instantPriceAtom = atom({
    key: 'artefact-page.form.instant-price',
    default: '',
});

export const instantPriceInvalidAtom = atom({
    key: 'artefact-page.form.initial-price-instant-state',
    default: false,
});

export const bidPriceAtom = atom({
    key: 'artefact-page.form.bid-price',
    default: '',
});

export const bidPriceInvalidAtom = atom({
    key: 'artefact-page.form.bid-price-instant-state',
    default: false,
});

export const commentAtom = atom({
    key: 'artefact-page.form.comment',
    default: '',
});
