import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import CardFooter from '$/components/Cards/CardFooter';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { AuctionData } from '$shared/types/auctions';
import { useUserBidsQueryKey } from '$/hooks/auctions/useUserBids';
import { AnimalType } from '$shared/types/animals';

interface Props {
    auction: AuctionData & { type: string };
    animalType: AnimalType;
}

const BidItemButton = ({ auction, animalType }: Props): JSX.Element => {
    const { bids, auctionId } = auction;
    const { t } = useTranslation('MarketplacePage');
    const { authType, userAddress } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache(useUserBidsQueryKey(userAddress));
    const [disabled, setDisabled] = useState(false);

    const myBids = useMemo(
        () => Object.values(bids).filter(({ author, status }) => status === 'open' && author === userAddress),
        [bids, userAddress],
    );

    const cancelBids = useEffectiveCallback(async () => {
        if (disabled) return;

        setDisabled(true);

        try {
            for (const { bidId } of myBids) {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.cancelBid,
                    authType,
                    auctionId,
                    bidId,
                );

                await waitForTransaction();
            }
            await invalidateQueryCache();
            showSuccessMessage(t, 'auction.canceled_bid');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
        setDisabled(false);
    });

    return (
        <CardFooter
            isAuth
            onClick={cancelBids}
            disabled={disabled}
            text={myBids.length > 1 ? 'Cancel bids' : 'Cancel bid'}
            isMutant={animalType == AnimalType.MUTANTS}
            isEagle={animalType == AnimalType.EAGLES}
        />
    );
};

export default BidItemButton;
