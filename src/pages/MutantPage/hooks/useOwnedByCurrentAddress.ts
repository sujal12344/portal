import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import useMutantDetails from '$/hooks/mutant/useMutantDetails';
import { authAddressSelector } from '$/store/selectors';

const useOwnedByCurrentAddress = (): boolean => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { assetDetails } = {} } = useMutantDetails(nftId);

    const authAddress = useSelector(authAddressSelector);

    return authAddress ? authAddress === assetDetails?.owner : false;
};

export default useOwnedByCurrentAddress;
