import { useRecoilValue } from 'recoil';

import { isPlaceBidPanelOpenedAtom } from '../state/view-states';
import useAuctionHandlers from './useAuctionHandlers';
import usePageData from './usePageData';

const useSubPanel = (): {
    showStartAuctionPanel: boolean;
    showPlaceBidPanel: boolean;
    subPanelOpened: boolean;
} => {
    const { artefact: item } = usePageData();
    const showPlaceBidPanel = useRecoilValue(isPlaceBidPanelOpenedAtom);
    const { showStartAuctionPanel } = useAuctionHandlers();

    return {
        showStartAuctionPanel,
        showPlaceBidPanel,
        subPanelOpened: (item?.onSale && showPlaceBidPanel) || showStartAuctionPanel,
    };
};

export default useSubPanel;
