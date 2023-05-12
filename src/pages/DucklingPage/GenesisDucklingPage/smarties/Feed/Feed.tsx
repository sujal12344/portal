import React from 'react';
import { useSetRecoilState } from 'recoil';
import { useTranslation } from 'react-i18next';

import { DECIMAL } from '$shared/constants';
import { int, limit } from '$shared/utils';
import { unitAmount } from '$shared/domain/amounts';

import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import { useRouteParams } from '$/hooks/react-router';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import useMaxToFeedWithSignature, {
    maxToFeedWithSignatureQueryKey,
} from '$/hooks/baby-ducks/useMaxToFeedWithSignature';
import useBabyDuckDetails, { babyDuckQueryKey } from '$/hooks/baby-ducks/useBabyDuckDetails';
import { dappStaticQueryKey } from '$/hooks/dapp/useDappStatic';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import genesisDucklingService from '$/services/api/genesis-duckling';
import { useSpiceBalance } from '$/hooks/balances';
import { fixFloat, omitZeros } from '$/utils/formatNumber';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

import { isFeedingAtom } from '../../../state';
import Feeding from '../../../components/Feeding';

const Feed = (): JSX.Element => {
    const { t } = useTranslation();
    const { userAddress, authType } = useAuth();
    const { nftId } = useRouteParams(ROUTES.DUCKLING);
    const { data: duckling } = useBabyDuckDetails(nftId);
    const { data: balance } = useSpiceBalance();
    const { data: serverSignature } = useMaxToFeedWithSignature(userAddress);
    const setFeeding = useSetRecoilState(isFeedingAtom);

    const { assetId: ducklingId = '', growth = 0, feedNeeded = 0, blacklisted = false } = duckling ?? {};
    const { maxToFeed = int(0) } = serverSignature ?? {};
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const invalidateQueryCache = useInvalidateQueryCache(
        babyDuckQueryKey(ducklingId),
        maxToFeedWithSignatureQueryKey(userAddress),
        dappStaticQueryKey(genesisDucklingService, 'globalIssuedTimestamp'),
    );

    const startFeedProcess = useEffectiveCallback(async (spiceValue: number) => {
        if (!serverSignature || blacklisted) {
            return;
        }
        const { userNonce, signature } = serverSignature;

        setFeeding(true);
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.feedGenesisDuckling,
                authType,
                {
                    maxToFeed,
                    ducklingId,
                    signature,
                    userNonce,
                    feedAmount: unitAmount(spiceValue, 'SPICE'),
                },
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
    const maxSpiceValue = limit(0, feedNeeded, fixFloat(feedNeeded - growth, { maxDecimals: 14 }));
    const feedLimit = limit(0, maxToFeed / DECIMAL.SPICE, maxSpiceValue);
    const feedLimitForCurrentBalance = limit(0, feedLimit, balance ?? 0);

    return (
        <Feeding
            tokenName="$SPICE"
            feedLimit={feedLimitForCurrentBalance}
            onFeed={startFeedProcess}
            isHidden={growth >= feedNeeded || blacklisted}
            calculateNewLevel={calculateNewLevel}
        />
    );
};

export default Feed;
