import React from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil';

import { toWavesInt } from '$shared/domain/amounts';

import { MAX_SUM, showErrorMessage, showSuccessMessage } from '$/services/utils';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { artefactQueryKey } from '$/hooks/items/useArtefact';
import { bidsForAssetQueryKey } from '$/hooks/auctions/useBidsForAsset';
import { userEGGBalanceQueryKey, userWavesBalanceQueryKey } from '$/hooks/balances/useBalance';

import {
    commentAtom,
    initialPriceAtom,
    initialPriceInvalidAtom,
    instantPriceAtom,
    instantPriceInvalidAtom,
} from '../../state/form-elements';
import { disabledFormAtom } from '../../state/view-states';
import usePageData from '../../hooks/usePageData';
import useAuctionHandlers from '../../hooks/useAuctionHandlers';
import ActionButton from './ActionButton';

const StartAuctionButton = (): JSX.Element => {
    const { t } = useTranslation();
    const { authType, userAddress } = useAuth();

    const { artefact: item } = usePageData();
    const initialPrice = useRecoilValue(initialPriceAtom);
    const setInitialPriceInvalid = useSetRecoilState(initialPriceInvalidAtom);
    const instantPrice = useRecoilValue(instantPriceAtom);
    const setInstantPriceInvalid = useSetRecoilState(instantPriceInvalidAtom);
    const comment = useRecoilValue(commentAtom);
    const [disabledForm, setDisabledForm] = useRecoilState(disabledFormAtom);
    const invalidateQueryCache = useInvalidateQueryCache();

    const { setShowStartAuctionPanel } = useAuctionHandlers();

    const initAuction = useEffectiveCallback(async () => {
        if (disabledForm || item?.assetId == null) return;

        const result = {
            initialPriceInvalid: false,
            instantPriceInvalid: false,
        };
        const initialPriceNumber = parseFloat(initialPrice);
        const instantPriceNumber = parseFloat(instantPrice);
        if (
            !initialPrice ||
            Number.isNaN(initialPriceNumber) ||
            initialPriceNumber > MAX_SUM ||
            initialPriceNumber < 0
        ) {
            result.initialPriceInvalid = true;
        }
        if (
            !instantPrice ||
            Number.isNaN(instantPriceNumber) ||
            instantPriceNumber > MAX_SUM ||
            instantPriceNumber < 0
        ) {
            result.instantPriceInvalid = true;
        }
        if (result.initialPriceInvalid || result.instantPriceInvalid) {
            setInitialPriceInvalid(result.initialPriceInvalid);
            setInstantPriceInvalid(result.instantPriceInvalid);
            return;
        }
        setDisabledForm(true);
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.initAuction,
                authType,
                item?.assetId,
                {
                    initialPrice: toWavesInt(initialPriceNumber),
                    instantPrice: toWavesInt(instantPriceNumber),
                    comment,
                },
            );
            await waitForTransaction();

            setShowStartAuctionPanel(false);
            await invalidateQueryCache(
                artefactQueryKey(item?.assetId ?? ''),
                bidsForAssetQueryKey(item?.assetId ?? ''),
                userWavesBalanceQueryKey(userAddress),
                userEGGBalanceQueryKey(userAddress),
            );
            showSuccessMessage(t, 'duckpage.auction.started');
        } catch (e: any) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
        setDisabledForm(false);
    });

    return (
        <ActionButton onClick={initAuction}>
            <Trans i18nKey="common.start" />
        </ActionButton>
    );
};

export default StartAuctionButton;
