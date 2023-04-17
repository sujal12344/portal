import { useDispatch } from 'react-redux';

import type { IArtefact, IAuctionBidForAsset } from '$shared/types';
import { int } from '$shared/utils';

import { updateBalances } from '$/store/actions/auth.actions';
import { useWavesPrice, useEggPrice } from '$/hooks/exchangers/prices';
import { useEggBalance, useWavesBalance } from '$/hooks/balances';
import useBidsForAsset from '$/hooks/auctions/useBidsForAsset';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useArtefact from '$/hooks/items/useArtefact';

import usePageParams from './usePageParams';

type PageData = {
    wavesPrice: number;
    eggPrice: number;
    artefact: IArtefact | undefined;
    bids: IAuctionBidForAsset[];
    eggBalance: integer;
    wavesBalance: integer;
    updatePageData: () => Promise<void>;
    isLoading: boolean;
    artefactIsLoading: boolean;
    wavesPriceIsLoading: boolean;
    eggPriceIsLoading: boolean;
    bidsIsLoading: boolean;
    eggBalanceIsLoading: boolean;
    wavesBalanceIsLoading: boolean;
};

const DEFAULTS = {
    PRICE: 0,
    BALANCE: int(0),
    BIDS: [],
};

const usePageData = (): PageData => {
    const dispatch = useDispatch();
    const { nftId } = usePageParams();
    const { userAddress } = useAuth();

    const { data: wavesPrice = DEFAULTS.PRICE, isLoading: wavesPriceIsLoading } = useWavesPrice();
    const { data: eggPrice = DEFAULTS.PRICE, isLoading: eggPriceIsLoading } = useEggPrice();
    const { data: artefact, isLoading: artefactIsLoading, refetch: refetchArtefact } = useArtefact(nftId);
    const { data: bids = DEFAULTS.BIDS, isLoading: bidsIsLoading, refetch: refetchBids } = useBidsForAsset(nftId);
    const {
        data: eggBalance = DEFAULTS.BALANCE,
        isLoading: eggBalanceIsLoading,
        refetch: refetchEggBalance,
    } = useEggBalance();
    const {
        data: wavesBalance = DEFAULTS.BALANCE,
        isLoading: wavesBalanceIsLoading,
        refetch: refetchWavesBalance,
    } = useWavesBalance();

    const updatePageData = useEffectiveCallback(async () => {
        await Promise.all([refetchArtefact(), refetchBids(), refetchEggBalance(), refetchWavesBalance()]);
        dispatch(updateBalances(userAddress));
    });

    return {
        wavesPrice,
        eggPrice,
        artefact,
        bids,
        eggBalance,
        wavesBalance,
        updatePageData,
        isLoading:
            artefactIsLoading ||
            wavesPriceIsLoading ||
            eggPriceIsLoading ||
            bidsIsLoading ||
            eggBalanceIsLoading ||
            wavesBalanceIsLoading,
        artefactIsLoading,
        wavesPriceIsLoading,
        eggPriceIsLoading,
        bidsIsLoading,
        eggBalanceIsLoading,
        wavesBalanceIsLoading,
    };
};

export default usePageData;
