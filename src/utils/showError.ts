/* eslint-disable @typescript-eslint/no-explicit-any */
import { TFunction } from 'react-i18next';

import { showErrorMessage } from '$/services/utils';

const checkMessage = (err: Record<string, any>): err is { message: string } => 'message' in err;

const showError = (err: unknown, t: TFunction): void => {
    const isObj = typeof err === 'object' && err !== null;

    if (isObj && checkMessage(err) && !String(err?.message).includes('User rejection')) {
        showErrorMessage(t, err?.message);
    } else {
        // eslint-disable-next-line no-console
        console.error(err);
    }
};

export default showError;
