import { useSelector } from 'react-redux';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import { useQueryClient } from 'react-query';
import { useTranslation } from 'react-i18next';

import swal from '@sweetalert/with-react';

import { useDuckDetails } from '$/hooks/duck';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { showSuccessMessage } from '$/services/utils';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';
import { authTypeSelector } from '$/store/selectors';
import { ROUTES } from '$/constants';
import { EDuckTabs } from '$/types/duck';
import { ETurtleTabs } from '$/types/turtle';
import useTurtleDetails from '$/hooks/turtle/useTurtleDetails';

import { useBids } from '../../../hooks';
import { getCanceledOptions, getCancelOptions } from '../config';

type TUseOnSaleHandlers = {
    handleRemove: () => void;
    handleAcceptHighestBid: () => void;
    handleInstantBuy: () => void;
};

const useOnSaleHandlers = (): TUseOnSaleHandlers => {
    const history = useHistory();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { pathname } = useLocation();

    const isDuck = pathname.includes('duck');

    const { data: duckData } = useDuckDetails(isDuck ? nftId : '');
    const { data: turtleData } = useTurtleDetails(isDuck ? '' : nftId);
    const data = isDuck ? duckData : turtleData;
    const { auctionId, instantPrice, eggSell } = data ?? {};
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
        const confirmed = await swal(getCancelOptions(t));

        if (confirmed) {
            await cancelAuction();
            swal(getCanceledOptions(t));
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
                nftId,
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
        if (auctionId == null || instantPrice == null || eggSell == null) {
            return;
        }
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.instantBuy,
                authType,
                auctionId,
                nftId,
                instantPrice,
                eggSell,
                !isDuck,
            );

            await waitForTransaction();
            await queryClient.invalidateQueries(['duck-details', nftId]);
            const route = isDuck
                ? getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN })
                : getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.MAIN });

            history.push(route);

            showSuccessMessage(t, 'duckpage.auction.bought_instantly');
        } catch (err) {
            showError(err, t);
        }
    };

    return { handleRemove, handleAcceptHighestBid, handleInstantBuy };
};

export default useOnSaleHandlers;
