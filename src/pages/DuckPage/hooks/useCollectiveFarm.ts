import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import { CollectiveFarmBalance } from '$shared/services/prices-and-balance';
import { IDuckDetailsLocked } from '$shared/types/ducks';

import { TFarmsWithStats } from '$/hooks/farms';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import gameService from '$/services/api/game';
import { authPublicKeySelector, authTypeSelector } from '$/store/selectors';
import showError from '$/utils/showError';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';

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

    const { data, refetch } = useDuckDetailsV2(nftId!);
    const { assetId } = data as IDuckDetailsLocked;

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
