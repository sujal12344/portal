import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { WAVES_DECIMALS } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';

import { ROUTES } from '$/constants';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { EDuckTabs } from '$/types/duck';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';
import useAuctionData from '$/hooks/animals/useAuctionData';
import { useRouteParams } from '$/hooks/react-router';

const useMakeABidHandlers = ({
    bid,
    animalType,
}: {
    bid: string;
    animalType: AnimalType;
}): { handleMakeBid: () => void } => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { nftId } = useRouteParams();
    const { t } = useTranslation('AnimalPage');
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
            await queryClient.invalidateQueries({ queryKey: ['bids-for-asset', nftId] });
            await queryClient.invalidateQueries({ queryKey: ['duck-details', nftId] });

            navigate(getUrl(ROUTES[animalType], { nftId, tab: EDuckTabs.MAIN }));

            showSuccessMessage(t, 'auction.bid_placed');
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleMakeBid };
};

export default useMakeABidHandlers;
