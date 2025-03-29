import { useDispatch } from 'react-redux';

import { int } from '$shared/utils';

import { useEggBalance, useWavesBalance } from '$/hooks/balances';
import { useEggPrice, useWavesPrice } from '$/hooks/exchangers/prices';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { updateBalances } from '$/store/actions/auth.actions';

import usePageParams from './usePageParams';
import useArtefactV2 from '$/hooks/items/useArtefactV2';
import { IArtefactV2 } from '$shared/types/items';
import { IAssetAuctionBidDataV2 } from '$shared/types/auctions';
import { ArtefactCooldown, ArtefactType } from '$shared/types';
import useArtefactCooldown from './useArtefactCooldown';

type PageData = {
    wavesPrice: number;
    eggPrice: number;
    artefact: IArtefactV2 | undefined;
    artefactCooldown: ArtefactCooldown | undefined;
    bids: IAssetAuctionBidDataV2[];
    eggBalance: integer;
    wavesBalance: integer;
    updatePageData: () => Promise<void>;
    isLoading: boolean;
    artefactIsLoading: boolean;
    wavesPriceIsLoading: boolean;
    eggPriceIsLoading: boolean;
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
    const { data: artefact, isLoading: artefactIsLoading, refetch: refetchArtefact } = useArtefactV2(nftId || '');
    const { data: artefactCooldown } = useArtefactCooldown(nftId || '', artefact?.name as ArtefactType);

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
        await Promise.all([refetchArtefact(), refetchEggBalance(), refetchWavesBalance()]);
        dispatch(updateBalances(userAddress));
    });

    return {
        wavesPrice,
        eggPrice,
        artefact,
        bids: artefact?.auction?.bids || [],
        eggBalance,
        wavesBalance,
        updatePageData,
        isLoading:
            artefactIsLoading ||
            wavesPriceIsLoading ||
            eggPriceIsLoading ||
            eggBalanceIsLoading ||
            wavesBalanceIsLoading,
        artefactIsLoading,
        wavesPriceIsLoading,
        eggPriceIsLoading,
        eggBalanceIsLoading,
        wavesBalanceIsLoading,
        artefactCooldown,
    };
};

export default usePageData;
