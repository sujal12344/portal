import { useTranslation } from 'react-i18next';
import { useSetRecoilState } from 'recoil';

import { DECIMAL } from '$shared/constants';
import { unitAmount } from '$shared/domain/amounts';
import { int, limit } from '$shared/utils';

import useBabyDuckDetails, { babyDuckQueryKey } from '$/hooks/baby-ducks/useBabyDuckDetails';
import useMaxToFeedWithSignature, {
    maxToFeedWithSignatureQueryKey,
} from '$/hooks/baby-ducks/useMaxToFeedWithSignature';
import { useSpiceBalance } from '$/hooks/balances';
import { dappStaticQueryKey } from '$/hooks/dapp/useDappStatic';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import useTaskCompletionCheck from '$/hooks/tasks/useTaskCompletionCheck';
import genesisDucklingService from '$/services/api/genesis-duckling';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { fixFloat, omitZeros } from '$/utils/formatNumber';

import Feeding from '../../../components/Feeding';
import { isFeedingAtom } from '../../../state';
interface Props {
    maxToFeedState: number;
    onFeedUsed?: () => Promise<void>;
}

const Feed = ({ maxToFeedState, onFeedUsed }: Props): JSX.Element => {
    const { t } = useTranslation('DucklingPage');
    const { userAddress, authType } = useAuth();
    const { nftId } = useRouteParams();
    const { data: duckling } = useBabyDuckDetails(nftId);
    const { data: balance } = useSpiceBalance();
    const { data: serverSignature } = useMaxToFeedWithSignature(userAddress);
    const setFeeding = useSetRecoilState(isFeedingAtom);
    const { checkTaskCompletion } = useTaskCompletionCheck();

    const { assetId: ducklingId = '', growth = 0, feedNeeded = 0, blacklisted = false } = duckling ?? {};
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
                    maxToFeed: int(Math.round(maxToFeedState * DECIMAL.SPICE)),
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

            // Check for task completion and show popup if FEEDDUCKLING task completed
            try {
                await checkTaskCompletion();
            } catch (error) {
                console.error('[GenesisFeed] Failed to check task completion:', error);
            }
        } catch (e) {
            console.error('Error during feeding process:', e);
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
        setFeeding(false);
    });
    const calculateNewLevel = useEffectiveCallback((spiceValue: number) => omitZeros(growth + spiceValue, 2));
    const maxSpiceValue = limit(0, feedNeeded, fixFloat(feedNeeded - growth, { maxDecimals: 14 }));
    const feedLimit = limit(0, maxToFeedState, maxSpiceValue);
    const feedLimitForCurrentBalance = limit(0, feedLimit, balance ?? 0);
    return (
        <Feeding
            onFeedUsed={onFeedUsed}
            tokenName="$SPICE"
            feedLimit={feedLimitForCurrentBalance}
            onFeed={startFeedProcess}
            isHidden={growth >= feedNeeded || blacklisted}
            calculateNewLevel={calculateNewLevel}
        />
    );
};

export default Feed;
