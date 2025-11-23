/* eslint-disable @typescript-eslint/no-explicit-any */
import Swal from 'sweetalert2';
import withReactContent, { ReactSweetAlertOptions } from 'sweetalert2-react-content';

import Preloader from '$/components/common/Preloader';

// import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import { SwalType } from './interface';
import './SwalWrapper.scss';

const swal = withReactContent(Swal);

async function openSwalWrapper(
    type: SwalType = SwalType.Simple,
    data?: ReactSweetAlertOptions & { className?: string },
) {
    console.log('Opening Swal modal', { type, data });
    // Apply xmas theme to all swal modals if enabled
    // const isXmasEnabled = useFeatureFlag('XMAS_ENABLED'); // through hook error: Invalid hook call. Hooks can only be called inside of the body of a function component.
    // console.log({ isXmasEnabled });
    if (
        // isXmasEnabled &&
        data
    ) {
        // Ensure customClass object exists
        if (!data.customClass) {
            data.customClass = {};
        }
        console.log('Applying xmas class to Swal modal', { data });

        // Append xmas class to existing popup class or set it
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
