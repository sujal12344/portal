import type { WithTranslation } from 'react-i18next';

import { toEggs } from '$shared/domain/amounts';

interface ButtonOptions {
    text: string;
    value: boolean | null;
    visible: boolean;
    className: string;
    closeModal: boolean;
}

interface ModalOptions {
    title: string;
    text: string;
    buttons: {
        cancel: ButtonOptions;
        confirm: ButtonOptions;
    };
}

export const getConfirmHatchingModalOptions = (t: WithTranslation['t'], lastDuckPrice: eggint): ModalOptions => ({
    title: t('duck_incubator.hatching.hatch_confirmation'),
    text: t('duck_incubator.hatching.confirmation_text', {
        duckPrice: toEggs(lastDuckPrice),
    }),
    buttons: {
        cancel: {
            text: t('common.cancel'),
            value: null,
            visible: true,
            className: '',
            closeModal: false,
        },
        confirm: {
            text: t('duck_incubator.hatching.start_hatch_btn'),
            value: true,
            visible: true,
            className: 'bg-success',
            closeModal: false,
        },
    },
});
