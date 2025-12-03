import { useTranslation } from 'react-i18next';
import { useSetRecoilState } from 'recoil';

import { roundAmount, unitAmount } from '$shared/domain/amounts';
import { limit } from '$shared/utils';

import useBabyDuckDetails, { babyDuckQueryKey } from '$/hooks/baby-ducks/useBabyDuckDetails';
import { useSpiceBalance } from '$/hooks/balances';
import { dappStaticQueryKey } from '$/hooks/dapp/useDappStatic';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useMaxToFeedWithSignature from '$/hooks/baby-ducks/useMaxToFeedWithSignature';
import useTaskCompletionCheck from '$/hooks/tasks/useTaskCompletionCheck';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import bredDucklingService from '$/services/api/bred-duckling';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { fixFloat, omitZeros } from '$/utils/formatNumber';

import Feeding from '../../../components/Feeding';
import { isFeedingAtom } from '../../../state';

const Feed = (): JSX.Element => {
    const { t } = useTranslation('DucklingPage');
    const { authType, userAddress } = useAuth();
    const { nftId } = useRouteParams();
    const { data: duckling } = useBabyDuckDetails(nftId);
    const { data: balance } = useSpiceBalance();
    const setFeeding = useSetRecoilState(isFeedingAtom);
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { data: serverSignature } = useMaxToFeedWithSignature(userAddress);
    const { checkTaskCompletion } = useTaskCompletionCheck();

    const { assetId: ducklingId = '', growth = 0, feedNeeded = 0, blacklisted = false } = duckling ?? {};

    const invalidateQueryCache = useInvalidateQueryCache(
        babyDuckQueryKey(ducklingId),
        dappStaticQueryKey(bredDucklingService, 'globalIssuedTimestamp'),
    );

    const startFeedProcess = useEffectiveCallback(async (spiceValue: number) => {
        if (!serverSignature || serverSignature.maxToFeed <= 0 || blacklisted) {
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

            // Check for task completion and show popup if FEEDDUCKLING task completed
            try {
                await checkTaskCompletion();
            } catch (error) {
                console.error('[Feed] Failed to check task completion:', error);
            }
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
        setFeeding(false);
    });

    const calculateNewLevel = useEffectiveCallback((spiceValue: number) => omitZeros(growth + spiceValue, 2));

    const feedLimit =
        serverSignature && serverSignature.maxToFeed > 0
            ? limit(0, roundAmount(balance ?? 0, 'SPICE') / 1e8, fixFloat(feedNeeded - growth, { maxDecimals: 8 }))
            : 0;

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
