import { useRecoilState } from 'recoil';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { isAuctionPanelOpenedAtom } from '../state/view-states';

const useAuctionHandlers = (): {
    showStartAuctionPanel: boolean;
    setShowStartAuctionPanel: (flag: boolean) => void;
    toggleStartAuction: () => void;
} => {
    const [showStartAuctionPanel, setShowStartAuctionPanel] = useRecoilState(isAuctionPanelOpenedAtom);

    const toggleStartAuction = useEffectiveCallback(() => setShowStartAuctionPanel((flag) => !flag));

    return {
        showStartAuctionPanel,
        setShowStartAuctionPanel,
        toggleStartAuction,
    };
};

export default useAuctionHandlers;
