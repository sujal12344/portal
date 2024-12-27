import { useParams } from 'react-router-dom';

import { useAnimalDetailsV2 } from '$/hooks/animals';
import { AnimalType } from '$shared/types/animals';

const useCheckLock = (animalType: AnimalType): boolean => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { inWars, onFarming, onSale, inHunt } = {} } = useAnimalDetailsV2(nftId, animalType);

    return Boolean(inWars || onFarming || onSale || inHunt);
};

export default useCheckLock;
