import { useEffect } from 'react';
import { useParams } from 'react-router-dom';

import { useDuckDetails } from '$/hooks/duck';
import { useUpgradeMantle, TUseUpgradeMantle } from '$/hooks/items';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

interface IUseUpgradeMantle {
    afterUpgradeMantle?: () => void;
}

const useMantle = ({ afterUpgradeMantle }: IUseUpgradeMantle = {}): TUseUpgradeMantle => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { artefacts } = {} } = useDuckDetails(nftId);

    const { mantle } = artefacts || {};

    const { selectedMantleId, currentLevel, selectedLevel, upgradePrice, handleUpgradeMantle, setUpgradeData } =
        useUpgradeMantle();

    useEffect(() => {
        if (mantle) {
            const { id, level } = mantle;

            setUpgradeData({
                selectedMantleId: id,
                currentLevel: level,
                selectedLevel: level + 1,
            });
        }
    }, [mantle, setUpgradeData]);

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
