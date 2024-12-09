import { useTranslation } from 'react-i18next';

import { ANIMAL_PREFIXES } from '$shared/enums';
import { ILastBlockHeader } from '$shared/types';
import { HatchingAnimalsParams } from '$shared/types/animals';

import { breedingFelinesQueryKey, useBreedingFelines } from '$/hooks/animals/useBreeding';
import { hatchingFelinesQueryKey, useHatchingFelines } from '$/hooks/animals/useHatching';
import { userEGGBalanceQueryKey, userWavesBalanceQueryKey } from '$/hooks/balances';
import useLastBlock, { lastBlockQueryKey } from '$/hooks/blockchain/useLastBlock';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useFelineHatchPrice from '$/hooks/prices/useFelineHatchPrice';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

interface PageData {
    hatchingFelines: HatchingAnimalsParams[] | undefined;
    breedingFelines: HatchingAnimalsParams[] | undefined;
    lastBlock: ILastBlockHeader;
    loading: boolean;
    updatePageData: () => void;
    buyFeline: (couponAssetId?: string) => void;
    refetchHatching: () => void;
    refetchBreeding: () => void;
}

const usePageData = (): PageData => {
    const { userAddress: address } = useAuth();
    const {
        data: hatchingFelines = [],
        isLoading: isHatchingFelinesLoading,
        refetch: refetchHatching,
    } = useHatchingFelines(address);
    const {
        data: breedingFelines = [],
        isLoading: isBreedingFelinesLoading,
        refetch: refetchBreeding,
    } = useBreedingFelines(address);
    const { data: lastBlock, isLoading: isLastBlockLoading } = useLastBlock({
        enabled: hatchingFelines.length + breedingFelines.length > 0,
    });
    const invalidateQueryCache = useInvalidateQueryCache(
        lastBlockQueryKey(),
        hatchingFelinesQueryKey(address),
        breedingFelinesQueryKey(address),
        userWavesBalanceQueryKey(address),
        userEGGBalanceQueryKey(address),
    );
    const { t } = useTranslation();

    const updatePageData = useEffectiveCallback(async () => {
        await invalidateQueryCache();
    });

    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { authType } = useAuth();
    const felineHatchPrice = useFelineHatchPrice();

    const buyFeline = useEffectiveCallback(async (couponAssetId?: string) => {
        if (felineHatchPrice == null) {
            showErrorMessage(t, `Baby feline price doesn't found`);
            return;
        }
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyGenesisAnimal,
                authType,
                felineHatchPrice * 1500000 + 1500000,
                extraFee,
                ANIMAL_PREFIXES.FELI,
                couponAssetId,
            );
            await waitForTransaction();
            updatePageData();
            showSuccessMessage(t, 'felines.hatch_success');
            refetchHatching();
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });
    return {
        hatchingFelines,
        breedingFelines,
        lastBlock: lastBlock as ILastBlockHeader,
        loading: isHatchingFelinesLoading || isLastBlockLoading || isBreedingFelinesLoading,
        updatePageData,
        buyFeline,
        refetchHatching,
        refetchBreeding,
    };
};

export default usePageData;
