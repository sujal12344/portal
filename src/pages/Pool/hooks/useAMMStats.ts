import { useState, useEffect } from 'react';

import { Balance } from '$shared/services/AMM-pool';

import AMMPoolService from '$/services/api/AMM-pool';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

// eslint-disable-next-line import/prefer-default-export
export const useAMMStats = (): { liquidity: number; balances: Balance[]; userShare: number; refetch: () => void } => {
    const { userAddress, isAuth } = useAuth();

    const [liquidity, setLiquidity] = useState<number>(0);
    const [balances, setBalances] = useState<Balance[]>([]);
    const [userShare, setUserShare] = useState<number>(0);

    const fetchData = useEffectiveCallback(() => {
        AMMPoolService.getBalances().then((balances) => {
            setBalances(balances);
            setLiquidity(balances.reduce((acc, { value }) => acc + value, 0));
        });
        if (isAuth) {
            AMMPoolService.getUserShare(userAddress).then((share) => {
                setUserShare(share);
            });
        }
    });

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return { liquidity, balances, userShare, refetch: fetchData };
};
