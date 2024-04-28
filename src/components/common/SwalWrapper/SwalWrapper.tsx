/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';

import swal from '@sweetalert/with-react';

import Preloader from '$/components/common/Preloader';

import { SwalType, SwalWrapperExtendedInterface, SwalWrapperInterface } from './interface';
import './SwalWrapper.scss';

function OpenSwalWrapper(
    type: SwalType = SwalType.Simple,
    data: SwalWrapperExtendedInterface | Record<string, any> = {},
) {
    if (type === SwalType.Simple) {
        return swal(data);
    }
    if (type === SwalType.ClaimLoader) {
        const swalData: SwalWrapperInterface = {
            content: <Preloader />,
            title: 'Loading...',
            buttons: {
                cancel: {
                    text: 'Close',
                    value: null,
                    visible: true,
                    className: '',
                    closeModal: true,
                },
            },
            className: 'swal-modal-footer-blue-center',
        };
        return swal(swalData);
    }
}

export default OpenSwalWrapper;
