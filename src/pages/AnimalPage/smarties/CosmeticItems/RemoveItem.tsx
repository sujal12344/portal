import { useTranslation } from 'react-i18next';

import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { ROUTES } from '$/constants';
import { authService } from '$/services/authentication';
import Button from '$/components/common/Button';

import st from './CosmeticItems.module.scss';
import { animalPageRefetchAtom } from '../../config';
import { useRecoilState, useSetRecoilState } from 'recoil';

interface Props {
    roboDuckId: assetId;
    nameItem: string;
    userChoice?: string;
    closeButton: boolean;
}
const RemoveItem = ({ roboDuckId, nameItem, userChoice, closeButton }: Props): JSX.Element => {
    const { authType } = useAuth();
    const { nftId: animalId } = useRouteParams(ROUTES.DUCK);
    const { t } = useTranslation();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { data: extraFeeRemove } = useOracleStaticValue('extraFeeRemove');
    const [ts, setTs] = useRecoilState(animalPageRefetchAtom);
    const extraFeeForRemove = extraFeeRemove || 0;
    const extraFeeRemoveUi = (extraFeeForRemove / 100000000).toFixed(0);
    const removeItem = useEffectiveCallback(async () => {
        if (userChoice !== undefined) {
            const booleanValue = JSON.parse(userChoice);
            try {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.removeItemFromDuck,
                    authType,
                    animalId,
                    roboDuckId,
                    booleanValue ? extraFee : extraFeeRemove,
                    booleanValue,
                    nameItem,
                );
                await waitForTransaction();
                showSuccessMessage(t, 'Removed successfully!');
                console.log('Antes de setTs:', ts);
                setTs(new Date().getTime());
                console.log('Depois de setTs:', Date.now());
            } catch (e) {
                transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
            }
        }
    });

    return (
        <Button size="small" fluid disabled={closeButton === true} onClick={() => removeItem()}>
            <span className={st.removeButtonText}>
                {userChoice === 'true'
                    ? t('cosmetic.remove_price_true')
                    : t('cosmetic.remove_price_false', { extraFeeRemoveUi })}
            </span>
        </Button>
    );
};

export default RemoveItem;
