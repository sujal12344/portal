import { useTranslation } from 'react-i18next';

import { ANIMAL_PREFIXES } from '$shared/enums';
import { ILastBlockHeader } from '$shared/types';
import { HatchingAnimalsParams } from '$shared/types/animals';

import { breedingEaglesQueryKey, useBreedingEagles } from '$/hooks/animals/useBreeding';
import { hatchingEaglesQueryKey, useHatchingEagles } from '$/hooks/animals/useHatching';
import { userEGGBalanceQueryKey, userWavesBalanceQueryKey } from '$/hooks/balances';
import useLastBlock, { lastBlockQueryKey } from '$/hooks/blockchain/useLastBlock';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEagleHatchPrice from '$/hooks/prices/useEagleHatchPrice';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

interface PageData {
    hatchingEagles: HatchingAnimalsParams[] | undefined;
    breedingEagles: HatchingAnimalsParams[] | undefined;
    lastBlock: ILastBlockHeader;
    loading: boolean;
    updatePageData: () => void;
    buyEagle: (couponAssetId?: string) => void;
    refetchHatching: () => void;
    refetchBreeding: () => void;
}

const usePageData = (): PageData => {
    const { userAddress: address } = useAuth();
    const {
        data: hatchingEagles = [],
        isLoading: isHatchingEaglesLoading,
        refetch: refetchHatching,
    } = useHatchingEagles(address);
    const {
        data: breedingEagles = [],
        isLoading: isBreedingEaglesLoading,
        refetch: refetchBreeding,
    } = useBreedingEagles(address);
    const { data: lastBlock, isLoading: isLastBlockLoading } = useLastBlock({
        enabled: hatchingEagles.length + breedingEagles.length > 0,
    });
    const invalidateQueryCache = useInvalidateQueryCache(
        lastBlockQueryKey(),
        hatchingEaglesQueryKey(address),
        breedingEaglesQueryKey(address),
        userWavesBalanceQueryKey(address),
        userEGGBalanceQueryKey(address),
    );
    const { t } = useTranslation();

    const updatePageData = useEffectiveCallback(async () => {
        await invalidateQueryCache();
    });

    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { authType } = useAuth();
    const eagleHatchPrice = useEagleHatchPrice();

    const buyEagle = useEffectiveCallback(async (couponAssetId?: string) => {
        if (eagleHatchPrice == null) {
            showErrorMessage(t, `Baby eagle price doesn't found`);
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyGenesisAnimal,
                authType,
                eagleHatchPrice,
                extraFee,
                ANIMAL_PREFIXES.EAGL,
                couponAssetId,
            );
            await waitForTransaction();
            updatePageData();
            showSuccessMessage(t, 'eagles.hatch_success');
            refetchHatching();
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });
    return {
        hatchingEagles,
        breedingEagles,
        lastBlock: lastBlock as ILastBlockHeader,
        loading: isHatchingEaglesLoading || isLastBlockLoading || isBreedingEaglesLoading,
        updatePageData,
        buyEagle,
        refetchHatching,
        refetchBreeding,
    };
};

export default usePageData;
