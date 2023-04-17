import useAuth from '$/hooks/useAuth';

import usePageData from './usePageData';

const useItemOwnership = (): {
    owner: string;
    isOwnedByCurrentAddress: boolean;
} => {
    const { artefact: item } = usePageData();
    const { userAddress } = useAuth();

    return {
        owner: item?.owner ?? '',
        isOwnedByCurrentAddress: userAddress ? item?.owner === userAddress : false,
    };
};

export default useItemOwnership;
