import React from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil';

import { int } from '$shared/utils';
import { toEggs, toEggsInt } from '$shared/domain/amounts';

import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { MAX_SUM, showErrorMessage, showSuccessMessage } from '$/services/utils';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { userEGGBalanceQueryKey, userWavesBalanceQueryKey } from '$/hooks/balances/useBalance';
import { artefactQueryKey } from '$/hooks/items/useArtefact';
import { bidsForAssetQueryKey } from '$/hooks/auctions/useBidsForAsset';

import usePageData from '../../hooks/usePageData';
import { disabledBidPriceAtom, isPlaceBidPanelOpenedAtom } from '../../state/view-states';
import { bidPriceAtom, bidPriceInvalidAtom } from '../../state/form-elements';
import ActionButton from './ActionButton';

const MakeBidButton = (): JSX.Element => {
    const { t } = useTranslation();
    const { authType, userAddress } = useAuth();

    const { artefact: item } = usePageData();
    const bidPrice = useRecoilValue(bidPriceAtom);
    const setBidPriceInvalid = useSetRecoilState(bidPriceInvalidAtom);
    const setShowPlaceBidPanel = useSetRecoilState(isPlaceBidPanelOpenedAtom);
    const [disabledBidPrice, setDisabledBidPrice] = useRecoilState(disabledBidPriceAtom);
    const invalidateQueryCache = useInvalidateQueryCache();

    const makeBid = useEffectiveCallback(async () => {
        if (disabledBidPrice) return;

        const startPriceNumber = item?.startPrice ? item.startPrice : int(0);
        const bidPriceNumber = parseFloat(bidPrice);

        if (
            !bidPrice ||
            Number.isNaN(bidPriceNumber) ||
            bidPriceNumber > MAX_SUM ||
            toEggs(startPriceNumber) > bidPriceNumber ||
            item?.auctionId == null
        ) {
            setBidPriceInvalid(true);

            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.placeBid,
                authType,
                item?.auctionId,
                item?.assetId,
                toEggsInt(bidPriceNumber),
                item?.eggSell ?? true,
            );
            await waitForTransaction();
            await invalidateQueryCache(
                artefactQueryKey(item?.assetId ?? ''),
                bidsForAssetQueryKey(item?.assetId ?? ''),
                userWavesBalanceQueryKey(userAddress),
                userEGGBalanceQueryKey(userAddress),
            );

            setShowPlaceBidPanel(false);
            showSuccessMessage(t, 'duckpage.auction.bid_placed');
        } catch (e: any) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
        setDisabledBidPrice(false);
    });

    return (
        <ActionButton onClick={makeBid}>
            <Trans i18nKey="duckpage.place_a_bid" />
        </ActionButton>
    );
};

export default MakeBidButton;
