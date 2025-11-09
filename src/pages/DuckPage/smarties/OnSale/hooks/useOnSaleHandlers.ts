import { useTranslation } from 'react-i18next';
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
import useAuctionData from '$/hooks/animals/useAuctionData';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';

import { useBids } from '../../../hooks';
import { getCanceledOptions, getCancelOptions } from '../config';
import { SetterOrUpdater } from 'recoil';

type TUseOnSaleHandlers = {
    handleRemove: () => void;
    handleAcceptHighestBid: () => void;
    handleInstantBuy: () => void;
};

const useOnSaleHandlers = (setTs: SetterOrUpdater<number | undefined>): TUseOnSaleHandlers => {
    const navigate = useNavigate();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation(['AnimalPage', 'translations'], { nsMode: 'fallback' });
    const { pathname } = useLocation();
    const animalType = pathname.split('/')[1].toUpperCase() as AnimalType;
    const { data: auctionData } = useAuctionData(nftId!);
    const { auctionId, instantPrice, currency } = auctionData ?? {};
    const { highestBid: { auctionId: bidAuctionId, bidId } = {} } = useBids();
    const authType = useSelector(authTypeSelector);
    const route = getUrl(ROUTES[animalType], { nftId, tab: EDuckTabs.MAIN });

    const cancelAuction = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.cancelAuction,
                authType,
                auctionId,
            );

            await waitForTransaction();
            setTs(new Date().getTime());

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
            navigate(route);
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
                animalType,
            );

            await waitForTransaction();
            setTs(new Date().getTime());
            navigate(route);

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
                animalType,
            );

            await waitForTransaction();
            setTs(new Date().getTime());
            navigate(route);

            showSuccessMessage(t, 'auction.bought_instantly');
        } catch (err) {
            showError(err, t);
        }
    };

    return { handleRemove, handleAcceptHighestBid, handleInstantBuy };
};

export default useOnSaleHandlers;
