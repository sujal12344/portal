import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import { useDuckDetails } from '$/hooks/duck';
import { authAddressSelector } from '$/store/selectors';
import { useTurtleDetailsV2 } from '$/hooks/turtle';

const useOwnedByCurrentAddress = (isDuck = true): boolean => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { owner: duckOwner } = {} } = useDuckDetails(isDuck ? nftId : '');
    const { data: { owner: turtleOwner } = {} } = useTurtleDetailsV2(isDuck ? '' : nftId);

    const authAddress = useSelector(authAddressSelector);
    const owner = isDuck ? duckOwner : turtleOwner;

    return authAddress ? authAddress === owner : false;
};

export default useOwnedByCurrentAddress;
