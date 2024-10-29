import { useDispatch } from 'react-redux';
import { useRecoilState } from 'recoil';

import { userEGGBalanceQueryKey, userWavesBalanceQueryKey } from '$/hooks/balances/useBalance';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { updateBalances } from '$/store/actions/auth.actions';

import { isPlaceBidPanelOpenedAtom } from '../state/view-states';

const usePlaceBidHandlers = (): {
    showPlaceBidPanel: boolean;
    togglePlaceBid: () => Promise<void>;
    setShowPlaceBidPanel: (flag: boolean) => void;
} => {
    const dispatch = useDispatch();

    const [showPlaceBidPanel, setShowPlaceBidPanel] = useRecoilState(isPlaceBidPanelOpenedAtom);
    const invalidateQueryCache = useInvalidateQueryCache();

    const { needAuth, userAddress } = useAuth();

    const togglePlaceBid = useEffectiveCallback(async () => {
        if (needAuth()) return;

        await invalidateQueryCache(userWavesBalanceQueryKey(userAddress), userEGGBalanceQueryKey(userAddress));

        dispatch(updateBalances(userAddress));
        setShowPlaceBidPanel((flag) => !flag);
    });

    return {
        showPlaceBidPanel,
        togglePlaceBid,
        setShowPlaceBidPanel,
    };
};

export default usePlaceBidHandlers;
