import { useTranslation } from 'react-i18next';

import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { authService } from '$/services/authentication';
import Button from '$/components/common/Button';

import st from './CosmeticItems.module.scss';
import { animalPageRefetchAtom } from '../../config';
import { useRecoilState } from 'recoil';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import useCosmeticItemsByGroup from '$/hooks/items/useCosmeticItemsByGroup';

interface Props {
    roboDuckId: assetId;
    nameItem: string;
    userChoice?: string;
    closeButton: boolean;
}
const RemoveItem = ({ roboDuckId, nameItem, userChoice, closeButton }: Props): JSX.Element => {
    const { authType, userAddress } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache(useCosmeticItemsByGroup(userAddress));
    const { nftId: animalId } = useRouteParams();
    const { t } = useTranslation();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { data: extraFeeRemove } = useOracleStaticValue('extraFeeRemove');
    const [, setTs] = useRecoilState(animalPageRefetchAtom);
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
                await invalidateQueryCache();
                showSuccessMessage(t, 'Removed successfully!');
                setTs(new Date().getTime());
            } catch (e) {
                transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
            }
        }
    });

    return (
        <Button size="small" fluid disabled={closeButton === true} onClick={async () => removeItem()}>
            <span className={st.removeButtonText}>
                {userChoice === 'true'
                    ? t('cosmetic.remove_price_true')
                    : t('cosmetic.remove_price_false', { extraFeeRemoveUi })}
            </span>
        </Button>
    );
};

export default RemoveItem;
