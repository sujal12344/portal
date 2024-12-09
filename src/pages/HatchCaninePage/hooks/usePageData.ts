import { useTranslation } from 'react-i18next';

import { ANIMAL_PREFIXES } from '$shared/enums';
import { ILastBlockHeader } from '$shared/types';
import { HatchingAnimalsParams } from '$shared/types/animals';

import { breedingCaninesQueryKey, useBreedingCanines } from '$/hooks/animals/useBreeding';
import { hatchingCaninesQueryKey, useHatchingCanines } from '$/hooks/animals/useHatching';
import { userEGGBalanceQueryKey, userWavesBalanceQueryKey } from '$/hooks/balances';
import useLastBlock, { lastBlockQueryKey } from '$/hooks/blockchain/useLastBlock';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useCanineHatchPrice from '$/hooks/prices/useCanineHatchPrice';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

interface PageData {
    hatchingCanines: HatchingAnimalsParams[] | undefined;
    breedingCanines: HatchingAnimalsParams[] | undefined;
    lastBlock: ILastBlockHeader;
    loading: boolean;
    updatePageData: () => void;
    buyCanine: (couponAssetId?: string) => void;
    refetchHatching: () => void;
    refetchBreeding: () => void;
}

const usePageData = (): PageData => {
    const { userAddress: address } = useAuth();
    const {
        data: hatchingCanines = [],
        isLoading: isHatchingCaninesLoading,
        refetch: refetchHatching,
    } = useHatchingCanines(address);
    const {
        data: breedingCanines = [],
        isLoading: isBreedingCaninesLoading,
        refetch: refetchBreeding,
    } = useBreedingCanines(address);
    const { data: lastBlock, isLoading: isLastBlockLoading } = useLastBlock({
        enabled: hatchingCanines.length + breedingCanines.length > 0,
    });
    const invalidateQueryCache = useInvalidateQueryCache(
        lastBlockQueryKey(),
        hatchingCaninesQueryKey(address),
        breedingCaninesQueryKey(address),
        userWavesBalanceQueryKey(address),
        userEGGBalanceQueryKey(address),
    );
    const { t } = useTranslation();

    const updatePageData = useEffectiveCallback(async () => {
        await invalidateQueryCache();
    });

    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { authType } = useAuth();
    const canineHatchPrice = useCanineHatchPrice();

    const buyCanine = useEffectiveCallback(async (couponAssetId?: string) => {
        if (canineHatchPrice == null) {
            showErrorMessage(t, `Baby canine price doesn't found`);
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyGenesisAnimal,
                authType,
                canineHatchPrice * 1500000 + 1500000,
                extraFee,
                ANIMAL_PREFIXES.CANI,
                couponAssetId,
            );
            await waitForTransaction();
            updatePageData();
            showSuccessMessage(t, 'canines.hatch_success');
            refetchHatching();
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });
    return {
        hatchingCanines,
        breedingCanines,
        lastBlock: lastBlock as ILastBlockHeader,
        loading: isHatchingCaninesLoading || isLastBlockLoading || isBreedingCaninesLoading,
        updatePageData,
        buyCanine,
        refetchHatching,
        refetchBreeding,
    };
};

export default usePageData;
