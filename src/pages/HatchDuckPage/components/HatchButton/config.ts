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

// eslint-disable-next-line import/prefer-default-export
export const getConfirmHatchingModalOptions = (t: WithTranslation['t'], lastDuckPrice: eggint): ModalOptions => ({
    title: t('incubator.hatching.hatch_confirmation'),
    text: t('incubator.hatching.confirmation_text', {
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
            text: t('incubator.hatching.start_hatch_btn'),
            value: true,
            visible: true,
            className: 'bg-success',
            closeModal: false,
        },
    },
});
