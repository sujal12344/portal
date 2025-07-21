import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';

import Button from '$/components/common/Button';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import st from './CosmeticItems.module.scss';
import { useSetRecoilState } from 'recoil';
import { duckPageRefetchAtom } from '../../config';
import useArtefactV2 from '$/hooks/items/useArtefactV2';

interface Props {
    roboDuckId: assetId;
    nameItem: string;
    userChoice?: string;
    closeButton: boolean;
}
const RemoveItem = ({ roboDuckId, nameItem, userChoice, closeButton }: Props): JSX.Element => {
    const { authType } = useAuth();
    const { nftId: duckId } = useRouteParams();
    const setTs = useSetRecoilState(duckPageRefetchAtom);
    const { t } = useTranslation();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { data: extraFeeRemove } = useOracleStaticValue('extraFeeRemove');
    const extraFeeForRemove = extraFeeRemove || 0;
    const extraFeeRemoveUi = (extraFeeForRemove / 100000000).toFixed(0);

    const queryClient = useQueryClient();
    const { refetch } = useArtefactV2(duckId);

    const removeItem = useEffectiveCallback(async () => {
        if (userChoice !== undefined) {
            const booleanValue = JSON.parse(userChoice);
            try {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.removeItemFromDuck,
                    authType,
                    duckId,
                    roboDuckId,
                    booleanValue ? extraFee : extraFeeRemove,
                    booleanValue,
                    nameItem,
                );
                await waitForTransaction();
                queryClient.invalidateQueries({ queryKey: ['UserOwnedItemsV2'] });
                refetch();
                showSuccessMessage(t, 'Removed successfully!');
                setTs(Date.now());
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
