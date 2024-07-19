import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import { AnimalType } from '$shared/types/animals';

import { authAddressSelector } from '$/store/selectors';
import { useAnimalDetails } from '$/hooks/animals';

const useOwnedByCurrentAddress = (animalType: AnimalType): boolean => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { owner } = {} } = useAnimalDetails(nftId, animalType);

    const authAddress = useSelector(authAddressSelector);

    return authAddress ? authAddress === owner : false;
};

export default useOwnedByCurrentAddress;
