import { useTranslation } from 'react-i18next';
import { useQueryClient } from 'react-query';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation, useParams } from 'react-router-dom';

import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import { AnimalType } from '$shared/types/animals';

import { ROUTES } from '$/constants';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { EDuckTabs } from '$/types/duck';
import { ETurtleTabs } from '$/types/turtle';
import useAuctionData from '$/hooks/animals/useAuctionData';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';

import { useBids } from '../../../hooks';
import { getCanceledOptions, getCancelOptions } from '../config';

type TUseOnSaleHandlers = {
    handleRemove: () => void;
    handleAcceptHighestBid: () => void;
    handleInstantBuy: () => void;
};

const useOnSaleHandlers = (): TUseOnSaleHandlers => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { pathname } = useLocation();

    const isDuck = pathname.includes('duck');
    const { data: auctionData } = useAuctionData(nftId!);
    const { auctionId, instantPrice, currency } = auctionData ?? {};
    const { highestBid: { auctionId: bidAuctionId, bidId } = {} } = useBids();
    const authType = useSelector(authTypeSelector);

    const cancelAuction = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.cancelAuction,
                authType,
                auctionId,
            );

            await waitForTransaction();
            await queryClient.invalidateQueries(['duck-details', nftId]);

            showSuccessMessage(t, 'duckpage.auction.canceled_auction');
        } catch (err) {
            showError(err, t);
        }
    });

    const handleRemove = useEffectiveCallback(async () => {
        const swal = withReactContent(Swal);
        const confirmed = await swal.fire(getCancelOptions(t));

        if (confirmed.isConfirmed) {
            await cancelAuction();
            swal.fire(getCanceledOptions(t));
        } else {
            swal.close();
        }
    });

    const handleAcceptHighestBid = useEffectiveCallback(async () => {
        if (bidAuctionId == null || bidId == null) {
            return;
        }
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.acceptBid,
                authType,
                bidAuctionId,
                nftId!,
                bidId,
            );

            await waitForTransaction();
            await queryClient.invalidateQueries(['duck-details', nftId]);

            showSuccessMessage(t, 'duckpage.auction.bid_accepted');
        } catch (err) {
            showError(err, t);
        }
    });

    const handleInstantBuy = async () => {
        if (auctionId == null || instantPrice == null) {
            return;
        }
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.instantBuy,
                authType,
                auctionId,
                nftId!,
                instantPrice,
                currency !== 'WAVES',
                AnimalType.DUCKS,
            );

            await waitForTransaction();
            await queryClient.invalidateQueries(['duck-details', nftId]);
            const route = isDuck
                ? getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN })
                : getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.MAIN });

            navigate(route);

            showSuccessMessage(t, 'duckpage.auction.bought_instantly');
        } catch (err) {
            showError(err, t);
        }
    };

    return { handleRemove, handleAcceptHighestBid, handleInstantBuy };
};

export default useOnSaleHandlers;
