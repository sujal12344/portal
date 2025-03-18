import { useTranslation } from 'react-i18next';
import { useQueryClient } from 'react-query';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation, useParams } from 'react-router-dom';

import { WAVES_DECIMALS } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';

import { ROUTES } from '$/constants';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { EDuckTabs } from '$/types/duck';
import { ETurtleTabs } from '$/types/turtle';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';
import useAuctionData from '$/hooks/animals/useAuctionData';

const useMakeABidHandlers = ({ bid }: { bid: string }): { handleMakeBid: () => void } => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const { pathname } = useLocation();
    const isDuck = pathname.includes('duck');
    const { data } = useAuctionData(nftId!);

    const authType = useSelector(authTypeSelector);

    const handleMakeBid = useEffectiveCallback(async () => {
        if (!data || data.auctionId == null) {
            return;
        }
        try {
            if (!nftId) {
                throw new Error('NFT ID is required');
            }
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.placeBid,
                authType,
                data.auctionId,
                nftId,
                Number(bid) * WAVES_DECIMALS,
                data.currency !== 'WAVES',
                AnimalType.DUCKS,
            );

            await waitForTransaction();
            await queryClient.invalidateQueries(['bids-for-asset', nftId]);
            await queryClient.invalidateQueries(['duck-details', nftId]);

            if (isDuck) {
                navigate(getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN }));
            } else {
                navigate(getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.MAIN }));
            }

            showSuccessMessage(t, 'duckpage.auction.bid_placed');
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleMakeBid };
};

export default useMakeABidHandlers;
