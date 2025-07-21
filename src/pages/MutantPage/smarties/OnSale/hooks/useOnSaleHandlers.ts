import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation, useParams } from 'react-router-dom';

import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import { AnimalType } from '$shared/types/animals';

import { ROUTES } from '$/constants';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useBids from '$/pages/MutantPage/hooks/useBids';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { EDuckTabs } from '$/types/duck';
import { EMutantTabs } from '$/types/mutant';
import { ETurtleTabs } from '$/types/turtle';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';
import useAuctionData from '$/hooks/animals/useAuctionData';

import { getCanceledOptions, getCancelOptions } from '../config';

type TUseOnSaleHandlers = {
    handleRemove: () => void;
    handleAcceptHighestBid: () => void;
    handleInstantBuy: () => void;
};
const selectRoute = (nftId, isDuck, isTurtle) => {
    if (isDuck) {
        return getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN });
    }
    if (isTurtle) {
        return getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.MAIN });
    }
    return getUrl(ROUTES.MUTANT, { nftId, tab: EMutantTabs.MAIN });
};
const useOnSaleHandlers = (): TUseOnSaleHandlers => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation(['AnimalPage', 'translations'], { nsMode: 'fallback' });
    const { pathname } = useLocation();

    const isDuck = pathname.includes('duck');
    const isTurtle = pathname.includes('turtle');
    const { data: auctionData } = useAuctionData(nftId || '');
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
            await queryClient.invalidateQueries({ queryKey: ['mutant-details', nftId] });

            showSuccessMessage(t, 'auction.canceled_auction');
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
            await queryClient.invalidateQueries({ queryKey: ['mutant-details', nftId] });

            showSuccessMessage(t, 'auction.bid_accepted');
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
                AnimalType.MUTANTS,
            );

            await waitForTransaction();
            await queryClient.invalidateQueries({ queryKey: ['mutant-details', nftId] });
            const route = selectRoute(nftId, isDuck, isTurtle);
            navigate(route);

            showSuccessMessage(t, 'auction.bought_instantly');
        } catch (err) {
            showError(err, t);
        }
    };

    return { handleRemove, handleAcceptHighestBid, handleInstantBuy };
};

export default useOnSaleHandlers;
