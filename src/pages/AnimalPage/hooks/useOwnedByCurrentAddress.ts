import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import { AnimalType } from '$shared/types/animals';

import { authAddressSelector } from '$/store/selectors';
import { useAnimalDetailsV2 } from '$/hooks/animals';

const useOwnedByCurrentAddress = (animalType: AnimalType): boolean => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { owner } = {} } = useAnimalDetailsV2(nftId, animalType);

    const authAddress = useSelector(authAddressSelector);

    return authAddress ? authAddress === owner : false;
};

export default useOwnedByCurrentAddress;
