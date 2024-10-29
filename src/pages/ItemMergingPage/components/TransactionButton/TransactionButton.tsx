import { TFunction } from 'react-i18next';

import { IArtefact } from '$shared/types';

import { maxToFeedWithSignatureQueryKey } from '$/hooks/baby-ducks/useMaxToFeedWithSignature';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import { RecipeDataProps } from '../../assets/types';
import st from './TransactionButton.module.scss';

type TransactionButtonProps = {
    item: RecipeDataProps;
    artefacts: IArtefact[] | undefined;
    prize: string;
    assetId: string;
    assetValue: number;
    refetch;
    t: TFunction<'translation'>;
};

const TransactionButton = ({
    item,
    artefacts,
    prize,
    assetId,
    assetValue,
    refetch,
    t,
}: TransactionButtonProps): JSX.Element => {
    const { userAddress, authType } = useAuth();
    // const { data: extraFee } = useOracleStaticValue('extraFee');
    const invalidateQueryCache = useInvalidateQueryCache(maxToFeedWithSignatureQueryKey(userAddress));

    const artefactsAssetIdArr = artefacts
        ?.filter(({ name }) => name === item.name)
        .map((artefact) => artefact.assetId)
        .slice(0, item.amount);

    const onCraftItem = useEffectiveCallback(async () => {
        if (!artefactsAssetIdArr) return;
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.mergeItem,
                authType,
                item.name,
                artefactsAssetIdArr,
                assetId,
                assetValue,
            );

            await waitForTransaction();
            await invalidateQueryCache();
            await refetch();
            showSuccessMessage(t, 'item_crafting.modal_success_text', { item: t(prize) });
        } catch (error) {
            transactionService.handleException(error, ({ message }) => showErrorMessage(t, message, error));
        }
    });

    const isDisabled = !artefactsAssetIdArr || item.amount > artefactsAssetIdArr.length;

    return (
        <button type="button" className={st.button} onClick={onCraftItem} disabled={isDisabled}>
            {t('item_crafting.craft_btn')}
        </button>
    );
};

export default TransactionButton;
