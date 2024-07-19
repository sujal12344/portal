import { useTranslation } from 'react-i18next';

import type { HatchingTurtlesParams, ILastBlockHeader } from '$shared/types';

import useAuth from '$/hooks/useAuth';
import useLastBlock, { lastBlockQueryKey } from '$/hooks/blockchain/useLastBlock';
import useHatchingTurtles, { hatchingTurtlesQueryKey } from '$/hooks/turtle/useHatchingTurtles';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { userEGGBalanceQueryKey, userWavesBalanceQueryKey } from '$/hooks/balances';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useTurtleHatchPrice from '$/hooks/prices/useTurtleHatchPrice';
import useBreedingTurtles, { breedingTurtlesQueryKey } from '$/hooks/turtle/useBreedingTurtles';

interface PageData {
    hatchingTurtles: HatchingTurtlesParams[] | undefined;
    breedingTurtles: HatchingTurtlesParams[] | undefined;
    lastBlock: ILastBlockHeader | undefined | null;
    loading: boolean;
    updatePageData: () => void;
    buyTurtle: () => void;
    refetchHatching: () => void;
    refetchBreeding: () => void;
}

// eslint-disable-next-line import/prefer-default-export
export const usePageData = (): PageData => {
    const { userAddress: address } = useAuth();
    const {
        data: hatchingTurtles = [],
        isLoading: isHatchingTurtlesLoading,
        refetch: refetchHatching,
    } = useHatchingTurtles(address);
    const {
        data: breedingTurtles = [],
        isLoading: isBreedingTurtlesLoading,
        refetch: refetchBreeding,
    } = useBreedingTurtles(address);
    const { data: lastBlock, isLoading: isLastBlockLoading } = useLastBlock({
        enabled: hatchingTurtles.length + breedingTurtles.length > 0,
    });
    const invalidateQueryCache = useInvalidateQueryCache(
        lastBlockQueryKey(),
        hatchingTurtlesQueryKey(address),
        breedingTurtlesQueryKey(address),
        userWavesBalanceQueryKey(address),
        userEGGBalanceQueryKey(address),
    );
    const { t } = useTranslation();

    const updatePageData = useEffectiveCallback(async () => {
        await invalidateQueryCache();
    });

    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { authType } = useAuth();
    const turtleHatchPrice = useTurtleHatchPrice();

    const buyTurtle = useEffectiveCallback(async () => {
        if (turtleHatchPrice == null) {
            showErrorMessage(t, `Turtleling's price doesn't found`);
            return;
        }
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyGenesisTurtle,
                authType,
                turtleHatchPrice * 1500000 + 1500000,
                extraFee,
            );
            await waitForTransaction();
            updatePageData();
            showSuccessMessage(t, 'turtles.hatch_success');
            refetchHatching();
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });
    return {
        hatchingTurtles,
        breedingTurtles,
        lastBlock,
        loading: isHatchingTurtlesLoading || isLastBlockLoading || isBreedingTurtlesLoading,
        updatePageData,
        buyTurtle,
        refetchHatching,
        refetchBreeding,
    };
};
