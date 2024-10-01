import { useSelector } from 'react-redux';

import { authAddressSelector } from '$/store/selectors';

const useOwnedByCurrentAddress = (owner: string): boolean => {
    const authAddress = useSelector(authAddressSelector);

    return authAddress ? authAddress === owner : false;
};

export default useOwnedByCurrentAddress;
