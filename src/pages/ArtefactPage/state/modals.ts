import { atom } from 'recoil';

import { ARTEFACT_LIST_MODAL_TYPE, DUCK_LIST_MODAL_TYPE, PERCH_LIST_MODAL_TYPE } from '../constants';

export const duckListModalTypeAtom = atom<DUCK_LIST_MODAL_TYPE | ARTEFACT_LIST_MODAL_TYPE>({
    key: 'artefact-page.modal.type',
    default: DUCK_LIST_MODAL_TYPE.NONE,
});

export const perchListModalTypeAtom = atom<PERCH_LIST_MODAL_TYPE>({
    key: 'artefact-page.modal.type',
    default: PERCH_LIST_MODAL_TYPE.NONE,
});
