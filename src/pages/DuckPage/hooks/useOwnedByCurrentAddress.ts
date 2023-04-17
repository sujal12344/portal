import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import { useDuckDetails } from '$/hooks/duck';
import { authAddressSelector } from '$/store/selectors';

const useOwnedByCurrentAddress = (): boolean => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { owner } = {} } = useDuckDetails(nftId);

    const authAddress = useSelector(authAddressSelector);

    return authAddress ? authAddress === owner : false;
};

export default useOwnedByCurrentAddress;
