import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import { authAddressSelector } from '$/store/selectors';
import { useTurtleDetails } from '$/hooks/turtle';

const useOwnedByCurrentAddress = (): boolean => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { owner } = {} } = useTurtleDetails(nftId);

    const authAddress = useSelector(authAddressSelector);

    return authAddress ? authAddress === owner : false;
};

export default useOwnedByCurrentAddress;
