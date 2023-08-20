import { useSelector } from 'react-redux';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import { useQueryClient } from 'react-query';
import { useTranslation } from 'react-i18next';

import { WAVES_DECIMALS } from '$shared/constants';

import { useDuckDetails } from '$/hooks/duck';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';
import { ROUTES } from '$/constants';
import { EDuckTabs } from '$/types/duck';
import { ETurtleTabs } from '$/types/turtle';

const useMakeABidHandlers = ({ bid }: { bid: string }): { handleMakeBid: () => void } => {
    const history = useHistory();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const { pathname } = useLocation();
    const isDuck = pathname.includes('duck');

    const { data: { auctionId, eggSell } = {} } = useDuckDetails(nftId);

    const authType = useSelector(authTypeSelector);

    const handleMakeBid = useEffectiveCallback(async () => {
        if (auctionId == null) {
            return;
        }
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.placeBid,
                authType,
                auctionId,
                nftId,
                Number(bid) * WAVES_DECIMALS,
                eggSell,
            );

            await waitForTransaction();
            await queryClient.invalidateQueries(['bids-for-asset', nftId]);
            await queryClient.invalidateQueries(['duck-details', nftId]);

            if (isDuck) {
                history.push(getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN }));
            } else {
                history.push(getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.MAIN }));
            }

            showSuccessMessage(t, 'duckpage.auction.bid_placed');
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleMakeBid };
};

export default useMakeABidHandlers;
