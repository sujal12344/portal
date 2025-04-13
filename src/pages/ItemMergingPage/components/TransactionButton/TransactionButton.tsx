import { TFunction } from 'react-i18next';

import { Duckling } from '$shared/types';
import { IDuckDetailsV2 } from '$shared/types/ducks';
import { IArtefactV2 } from '$shared/types/items';

import { maxToFeedWithSignatureQueryKey } from '$/hooks/baby-ducks/useMaxToFeedWithSignature';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import pricesAndBalanceService from '$/services/api/prices-and-balance';

import { RecipeDataProps } from '../../assets/types';
import st from './TransactionButton.module.scss';

type TransactionButtonProps = {
    item: RecipeDataProps;
    ducksSelectedRecipe: RecipeDataProps | undefined;
    artefacts: IArtefactV2[] | undefined;
    ducklings: Duckling[] | undefined;
    ducks: IDuckDetailsV2[] | undefined;
    prize: string;
    assetId: string;
    assetValue: number;
    summedSelectedBabyDucksValue: number;
    ducklingPercentage: number | undefined;
    onResetSummedValue: () => void;
    refetch;
    t: TFunction<'translation'>;
    disabled;
    refreshSelectedDucks: () => void;
};

const TransactionButton = ({
    item,
    artefacts,
    ducklings,
    ducksSelectedRecipe,
    ducks,
    prize,
    assetId,
    assetValue,
    refetch,
    summedSelectedBabyDucksValue,
    ducklingPercentage,
    onResetSummedValue,
    t,
    disabled,
    refreshSelectedDucks,
}: TransactionButtonProps): JSX.Element => {
    const { userAddress, authType } = useAuth();
    // const { data: extraFee } = useOracleStaticValue('extraFee');
    const invalidateQueryCache = useInvalidateQueryCache(maxToFeedWithSignatureQueryKey(userAddress));

    const isSelectedDuckRecipe = JSON.stringify(ducksSelectedRecipe || {}) === JSON.stringify(item);

    const firstArtefactsAssetIdArr =
        artefacts
            ?.filter(({ name }) => name === item.baseItem)
            .map((artefact) => artefact.assetId)
            .slice(0, item.amount) || [];

    const secondArtefactsAssetIdArr =
        artefacts
            ?.filter(({ name }) => name === item.secondaryItem)
            .map((artefact) => artefact.assetId)
            .slice(0, item.secondaryItemAmount) || [];

    const selectedBabyDucks = isSelectedDuckRecipe ? ducklings?.map((ducklings) => ducklings.assetId) || [] : [];
    const selectedDucks = isSelectedDuckRecipe ? ducks?.map((duck) => duck.assetId) || [] : [];

    const artefactsAssetIdArr = Array.from(
        new Set([...firstArtefactsAssetIdArr, ...secondArtefactsAssetIdArr, ...selectedBabyDucks, ...selectedDucks]),
    );

    const onCraftItem = useEffectiveCallback(async () => {
        const balance = await pricesAndBalanceService.getAssetBalance(assetId, userAddress);

        if (balance < assetValue) {
            showErrorMessage(t, 'item_crafting.non_sufficient_funds');
            onResetSummedValue();
            return;
        }

        if (
            (ducklingPercentage !== undefined && summedSelectedBabyDucksValue === 0) ||
            (ducklingPercentage !== undefined && ducklingPercentage > summedSelectedBabyDucksValue) ||
            (!!item.genValue && (ducks?.length || 0) < 1)
        ) {
            showErrorMessage(t, 'item_crafting.check_ducks');
            onResetSummedValue();
            return;
        }

        if (artefactsAssetIdArr.length === 0) return;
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
            refreshSelectedDucks();
        } catch (error) {
            transactionService.handleException(error, ({ message }) => showErrorMessage(t, message, error));
        }
    });

    const isDisabled = disabled;

    return (
        <button type="button" className={st.button} onClick={onCraftItem} disabled={isDisabled}>
            {t('item_crafting.craft_btn')}
        </button>
    );
};

export default TransactionButton;
