import React from 'react';
import { useSetRecoilState } from 'recoil';
import { useTranslation } from 'react-i18next';

import { limit } from '$shared/utils';
import { roundAmount, unitAmount } from '$shared/domain/amounts';

import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import { useRouteParams } from '$/hooks/react-router';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import useBabyDuckDetails, { babyDuckQueryKey } from '$/hooks/baby-ducks/useBabyDuckDetails';
import { dappStaticQueryKey } from '$/hooks/dapp/useDappStatic';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import bredDucklingService from '$/services/api/bred-duckling';
import { useSpiceBalance } from '$/hooks/balances';
import { fixFloat, omitZeros } from '$/utils/formatNumber';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

import { isFeedingAtom } from '../../../state';
import Feeding from '../../../components/Feeding';

const Feed = (): JSX.Element => {
    const { t } = useTranslation();
    const { authType } = useAuth();
    const { nftId } = useRouteParams(ROUTES.DUCKLING);
    const { data: duckling } = useBabyDuckDetails(nftId);
    const { data: balance } = useSpiceBalance();
    const setFeeding = useSetRecoilState(isFeedingAtom);
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const { assetId: ducklingId = '', growth = 0, feedNeeded = 0, blacklisted = false } = duckling ?? {};

    const invalidateQueryCache = useInvalidateQueryCache(
        babyDuckQueryKey(ducklingId),
        dappStaticQueryKey(bredDucklingService, 'globalIssuedTimestamp'),
    );

    const startFeedProcess = useEffectiveCallback(async (spiceValue: number) => {
        if (blacklisted) {
            return;
        }
        setFeeding(true);
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.feedBredDuckling,
                authType,
                ducklingId,
                unitAmount(spiceValue, 'SPICE'),
                extraFee,
            );
            await waitForTransaction();
            await invalidateQueryCache();
            showSuccessMessage(t, 'ducklings.feed_success');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
        setFeeding(false);
    });

    const calculateNewLevel = useEffectiveCallback((spiceValue: number) => omitZeros(growth + spiceValue, 2));

    const feedLimit = limit(
        0,
        roundAmount(balance ?? 0, 'SPICE') / 1e8,
        fixFloat(feedNeeded - growth, { maxDecimals: 8 }),
    );

    return (
        <Feeding
            tokenName="$SPICE"
            feedLimit={feedLimit}
            isHidden={growth >= feedNeeded || blacklisted}
            calculateNewLevel={calculateNewLevel}
            onFeed={startFeedProcess}
        />
    );
};

export default Feed;
