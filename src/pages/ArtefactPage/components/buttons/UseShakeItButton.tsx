import React from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { useHistory } from 'react-router-dom';

import { useRouteParams } from '$/hooks/react-router';
import { ROUTES } from '$/constants';
import transactionService from '$/services/api/transaction';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import ActionButton from './ActionButton';

/*
interface ShakeItButtonProps {
    state?: {
        loaded: false;
        secondsRemaining: 180;
        canBeClaimed: false;
        claimedResult: false;
        shake: null;
    };
}
const state = {
    loaded: false,
    secondsRemaining: 180,
    canBeClaimed: false,
    claimedResult: false,
    shake: null,
};
*/

const ShakeItButton = (): JSX.Element => {
    const { t } = useTranslation();
    const history = useHistory();
    const { nftId } = useRouteParams(ROUTES.ITEM);
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { authType } = useAuth();

    const handleShakeIt = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.startShakeIt,
                authType,
                nftId,
                extraFee,
            );
            showSuccessMessage(t, 'common.loading');
            await waitForTransaction();
            history.replace(generatePath(ROUTES.SHAKEIT, { nftId }));
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });
    return (
        <ActionButton color="secondary" onClick={handleShakeIt}>
            {t('artefact.use')}
        </ActionButton>
    );
};

export default ShakeItButton;
