import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import useMutantDetails from '$/hooks/mutant/useMutantDetailsV2';
import { authAddressSelector } from '$/store/selectors';

const useOwnedByCurrentAddress = (): boolean => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data } = useMutantDetails(nftId || '');

    const authAddress = useSelector(authAddressSelector);

    return authAddress ? authAddress === data?.owner : false;
};

export default useOwnedByCurrentAddress;
