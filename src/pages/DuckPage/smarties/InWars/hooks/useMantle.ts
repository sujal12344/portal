import { useEffect } from 'react';

import { TUseUpgradeMantle, useUpgradeMantle } from '$/hooks/items';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useAuth from '$/hooks/useAuth';
import warsService from '$/services/api/mantle';

interface IUseUpgradeMantle {
    afterUpgradeMantle?: () => void;
}

const useMantle = ({ afterUpgradeMantle }: IUseUpgradeMantle = {}): TUseUpgradeMantle => {
    const { userAddress } = useAuth();

    const { selectedMantleId, currentLevel, selectedLevel, upgradePrice, handleUpgradeMantle, setUpgradeData } =
        useUpgradeMantle();

    useEffect(() => {
        const fetchMantleParams = async () => {
            try {
                const wornMantlesParams = await warsService.fetchWornMantleParamsByUser(userAddress);
                const mantle = wornMantlesParams.data;

                if (mantle) {
                    const { id, level } = mantle;

                    setUpgradeData({
                        selectedMantleId: id,
                        currentLevel: level,
                        selectedLevel: level + 1,
                    });
                }
            } catch (error) {
                console.error('[USE MANTLE HOOK ERROR]:', error);
            }
        };

        fetchMantleParams();
    }, [userAddress, setUpgradeData]);

    const onUpgradeMantle = useEffectiveCallback(async () => {
        await handleUpgradeMantle();
        afterUpgradeMantle?.();
    });

    return {
        currentLevel,
        selectedMantleId,
        upgradePrice,
        selectedLevel,
        setUpgradeData,
        handleUpgradeMantle: onUpgradeMantle,
    };
};

export default useMantle;
