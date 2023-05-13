import React, { useMemo, useState } from 'react';
import 'rc-slider/assets/index.css';
import { Trans, useTranslation } from 'react-i18next';

import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import { useRouteParams } from '$/hooks/react-router';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useBabyDuckDetails, { babyDuckQueryKey } from '$/hooks/baby-ducks/useBabyDuckDetails';
import useTurningIntoDuckTimer from '$/hooks/baby-ducks/useTurningIntoDuckTimer';
import useActiveBreedingList, { activeBreedingListQueryKey } from '$/hooks/baby-ducks/useActiveBreedingList';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { dappStaticQueryKey } from '$/hooks/dapp/useDappStatic';
import { ducksForBreedingQueryKey } from '$/hooks/duck/useDucksForBreeding';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import transactionService from '$/services/api/transaction';
import bredDucklingService from '$/services/api/bred-duckling';
import Button from '$/components/common/Button';
import Spinner from '$/components/common/Spinner';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

import classes from './TurnIntoDuck.module.css';

const TurnIntoDuck = (): JSX.Element | null => {
    const [isLoading, setIsLoading] = useState(false);
    const { nftId } = useRouteParams(ROUTES.DUCKLING);
    const { t } = useTranslation();
    const { authType, userAddress } = useAuth();
    const { data: duckling } = useBabyDuckDetails(nftId);
    const { timer, cooldownIsLoading, timerIsFinished } = useTurningIntoDuckTimer(nftId);
    const { data: activeBreedingList } = useActiveBreedingList();
    const invalidateQueryCache = useInvalidateQueryCache(
        ducksForBreedingQueryKey(userAddress),
        activeBreedingListQueryKey(userAddress),
        babyDuckQueryKey(nftId),
        dappStaticQueryKey(bredDucklingService, 'globalIssuedTimestamp'),
    );

    const { assetId: ducklingId = '', blacklisted } = duckling ?? {};
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const turnDucklingIntoDuck = useEffectiveCallback(async () => {
        const txId = activeBreedingList?.getByValue(ducklingId);
        if (txId == null || blacklisted || !timerIsFinished) {
            return;
        }

        setIsLoading(true);
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.finishDucklingBreeding,
                authType,
                txId,
                ducklingId,
                extraFee,
            );
            await waitForTransaction();
            await invalidateQueryCache();
            showSuccessMessage(t, 'ducklings.turned_into_duck');
            return;
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
        setIsLoading(false);
    });

    const buttonContent = useMemo(() => {
        if (isLoading || cooldownIsLoading) {
            return <Spinner />;
        }
        if (!timerIsFinished) {
            return timer;
        }

        return <Trans i18nKey="duckling_page.turn_into_duck" />;
    }, [cooldownIsLoading, isLoading, timer, timerIsFinished]);

    if (blacklisted) {
        return null;
    }

    return (
        <div className={classes.wrapper}>
            <Button fluid onClick={turnDucklingIntoDuck} disabled={isLoading || cooldownIsLoading || !timerIsFinished}>
                {buttonContent}
            </Button>
            <div className="mt-3 text-center font-size-13">
                <Trans i18nKey="duckling_page.turn_into_duck_text" />
            </div>
        </div>
    );
};

export default TurnIntoDuck;
