import { useMemo, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';
import Spinner from '$/components/common/Spinner';
import { ROUTES } from '$/constants';
import useActiveBreedingList from '$/hooks/baby-ducks/useActiveBreedingList';
import useBabyDuckDetails, { babyDucksQueryKey } from '$/hooks/baby-ducks/useBabyDuckDetails';
import useTurningIntoAnimalTimer from '$/hooks/baby-ducks/useTurningIntoDuckTimer';
import { dappStaticQueryKey } from '$/hooks/dapp/useDappStatic';
import { ducksForBreedingQueryKey } from '$/hooks/duck/useDucksForBreeding';
import { hatchingDucksQueryKey } from '$/hooks/duck/useHatchingDucks';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import genesisDucklingService from '$/services/api/genesis-duckling';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import classes from './TurnIntoDuck.module.css';

const TurnIntoDuck = (): JSX.Element => {
    const [isLoading, setIsLoading] = useState(false);
    const { nftId } = useRouteParams(ROUTES.DUCKLING);
    const { t } = useTranslation();
    const { authType, userAddress } = useAuth();
    const { data: duckling } = useBabyDuckDetails(nftId);
    const { data: activeBreedingList } = useActiveBreedingList();
    const { assetId: ducklingId = '', blacklisted } = duckling ?? {};
    const txId = activeBreedingList?.getByValue(ducklingId);
    const { timer, cooldownIsLoading, timerIsFinished } = useTurningIntoAnimalTimer(nftId);
    const invalidateQueryCache = useInvalidateQueryCache(
        babyDucksQueryKey(),
        hatchingDucksQueryKey(userAddress),
        ducksForBreedingQueryKey(userAddress),
        dappStaticQueryKey(genesisDucklingService, 'globalIssuedTimestamp'),
    );
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const turnIntoDuck = useEffectiveCallback(async () => {
        if (blacklisted) {
            return;
        }
        setIsLoading(true);
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.finishDucklingBreeding,
                authType,
                txId as string,
                ducklingId,
                extraFee,
            );
            await waitForTransaction();
            await invalidateQueryCache();
            showSuccessMessage(t, 'ducklings.turn_into_duck_started');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        } finally {
            setIsLoading(false);
        }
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

    return (
        <div className={classes.wrapper}>
            <Button fluid onClick={turnIntoDuck} disabled={isLoading || cooldownIsLoading || !timerIsFinished}>
                {buttonContent}
            </Button>
            <div className="mt-3 text-center font-size-13">
                <Trans i18nKey="duckling_page.turn_into_duck_text" />
            </div>
        </div>
    );
};

export default TurnIntoDuck;
