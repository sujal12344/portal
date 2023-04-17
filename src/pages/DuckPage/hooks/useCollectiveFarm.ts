import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { CollectiveFarmBalance } from '$shared/services/prices-and-balance';

import { useDuckDetails } from '$/hooks/duck';
import { TFarmsWithStats } from '$/hooks/farms';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import gameService from '$/services/api/game';
import { authPublicKeySelector, authTypeSelector } from '$/store/selectors';
import showError from '$/utils/showError';

interface IUseCollectiveFarm {
    afterChangeCollectiveFarm?: () => void;
}

type TUseCollectiveFarm = {
    currentFarm: CollectiveFarmBalance | TFarmsWithStats | undefined;
    setCurrentFarm: (newFarm: CollectiveFarmBalance) => void;
    handleChangeFarm: () => void;
};

const useCollectiveFarm = ({ afterChangeCollectiveFarm }: IUseCollectiveFarm = {}): TUseCollectiveFarm => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const [currentFarm, setCurrentFarm] = useState<CollectiveFarmBalance>();

    const { data: { assetId = '' } = {}, refetch } = useDuckDetails(nftId);

    const authType = useSelector(authTypeSelector);
    const publicKey = useSelector(authPublicKeySelector);

    const { contract: farmContract = '' } = currentFarm || {};

    const handleChangeFarm = useEffectiveCallback(async () => {
        gameService
            .changeCollectiveFarm({
                duckId: assetId,
                authType,
                publicKey,
                farmContract,
            })
            .then(() => {
                refetch();
                afterChangeCollectiveFarm?.();
            })
            .catch((err) => showError(err, t));
    });

    return {
        currentFarm,
        setCurrentFarm,
        handleChangeFarm,
    };
};

export default useCollectiveFarm;
