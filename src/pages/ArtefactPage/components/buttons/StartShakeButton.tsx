import { Trans, useTranslation } from 'react-i18next';
import { generatePath, useHistory } from 'react-router-dom';

import useAuth from '$/hooks/useAuth';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { ROUTES } from '$/constants';

import ActionButton from './ActionButton';

type Props = {
    transKey: string;
    artefactId: string;
};

const StartShakeButton = ({ transKey, artefactId }: Props): JSX.Element => {
    const { authType } = useAuth();
    const extraFee = useOracleStaticValue('extraFee');
    const { t } = useTranslation();
    const history = useHistory();

    const startShake = async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.startShakeIt,
                authType,
                artefactId,
                extraFee,
            );
            showSuccessMessage(t, 'common.loading');
            await waitForTransaction();
            history.push(generatePath(ROUTES.SHAKEIT, { nftId: artefactId }));
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    };

    return (
        <ActionButton color="secondary" onClick={startShake}>
            <Trans i18nKey={transKey} />
        </ActionButton>
    );
};

export default StartShakeButton;
