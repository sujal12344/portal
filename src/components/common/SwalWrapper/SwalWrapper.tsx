/* eslint-disable @typescript-eslint/no-explicit-any */
import Swal from 'sweetalert2';
import withReactContent, { ReactSweetAlertOptions } from 'sweetalert2-react-content';

import Preloader from '$/components/common/Preloader';

import { SwalType } from './interface';
import './SwalWrapper.scss';

const swal = withReactContent(Swal);

async function openSwalWrapper(
    type: SwalType = SwalType.Simple,
    data?: ReactSweetAlertOptions & { className?: string },
) {
    if (data) {
        if (!data.customClass) data.customClass = {};
        data.customClass.popup = `${data.customClass.popup || ''} swal-modal-bg-xmas`.trim();
    }

    if (type === SwalType.Simple) {
        return swal.fire(data as any);
    }
    if (type === SwalType.ClaimLoader) {
        return swal.fire({
            html: <Preloader />,
            title: 'Loading...',
            confirmButtonText: 'Close',
            customClass: { popup: 'swal-modal-bg-xmas' },
        });
    }
}

export default openSwalWrapper;
