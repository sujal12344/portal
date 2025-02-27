/* eslint-disable @typescript-eslint/no-explicit-any */
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import Preloader from '$/components/common/Preloader';

import { SwalType, SwalWrapperExtendedInterface, SwalWrapperInterface } from './interface';
import './SwalWrapper.scss';

const swal = withReactContent(Swal);

async function openSwalWrapper(
    type: SwalType = SwalType.Simple,
    data: SwalWrapperExtendedInterface | Record<string, any> = {},
) {
    if (type === SwalType.Simple) {
        return swal.fire(data as any);
    }
    if (type === SwalType.ClaimLoader) {
        const swalData: SwalWrapperInterface = {
            html: <Preloader />,
            title: 'Loading...',
            confirmButtonText: 'Close',
        };
        return swal.fire(swalData as any);
    }
}

export default openSwalWrapper;
