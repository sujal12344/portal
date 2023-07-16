import { useTranslation } from 'react-i18next';

import type { HatchingTurtlesParams, ILastBlockHeader } from '$shared/types';

import useAuth from '$/hooks/useAuth';
import useLastBlock, { lastBlockQueryKey } from '$/hooks/blockchain/useLastBlock';
import useHatchingTurtles, { hatchingTurtlesQueryKey } from '$/hooks/turtle/useHatchingTurtles';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { turtlesForBreedingQueryKey } from '$/hooks/turtle/useTurtlesForBreeding';
import { userEGGBalanceQueryKey, userWavesBalanceQueryKey } from '$/hooks/balances';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import turtlesIncubatorService from '$/services/api/turtles-incubator';

interface PageData {
    hatchingTurtles: HatchingTurtlesParams[] | undefined;
    lastBlock: ILastBlockHeader | undefined | null;
    loading: boolean;
    updatePageData: () => void;
    buyTurtle: () => void;
}

// eslint-disable-next-line import/prefer-default-export
export const usePageData = (): PageData => {
    const { userAddress: address } = useAuth();
    const { data: hatchingTurtles = [], isLoading: isHatchingTurtlesLoading } = useHatchingTurtles(address);
    const { data: lastBlock, isLoading: isLastBlockLoading } = useLastBlock({ enabled: hatchingTurtles.length > 0 });
    const invalidateQueryCache = useInvalidateQueryCache(
        lastBlockQueryKey(),
        hatchingTurtlesQueryKey(address),
        turtlesForBreedingQueryKey(address),
        userWavesBalanceQueryKey(address),
        userEGGBalanceQueryKey(address),
    );
    const { t } = useTranslation();

    const updatePageData = useEffectiveCallback(async () => {
        await invalidateQueryCache();
    });

    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { authType } = useAuth();

    const getTurtlePrice = async () => {
        const {
            totalTRTLsAmount: n,
            discountCoefficient: g,
            typesAmount: t,
        } = await turtlesIncubatorService.getStaticKeys();

        const price = (100 + (n * g) / (10 * t) / 100) ** (5 / 10);
        return price * 10 * 1500000;
    };

    const buyTurtle = useEffectiveCallback(async () => {
        const turtlePrice = await getTurtlePrice();
        if (turtlePrice == null) {
            showErrorMessage(t, `Turtleling's price doesn't found`);
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyGenesisTurtle,
                authType,
                turtlePrice,
                extraFee,
            );
            await waitForTransaction();
            updatePageData();
            showSuccessMessage(t, 'turtles.hatch_success');
        } catch (e: any) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return {
        hatchingTurtles,
        lastBlock,
        loading: isHatchingTurtlesLoading || isLastBlockLoading,
        updatePageData,
        buyTurtle,
    };
};
