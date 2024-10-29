import { useMemo } from 'react';

import useMaxToFeedWithSignature from '$/hooks/baby-ducks/useMaxToFeedWithSignature';
import useAuth from '$/hooks/useAuth';

// eslint-disable-next-line import/prefer-default-export
export const useFeedLimit = (): number => {
    const { userAddress } = useAuth();
    const { data: serverSignature = { maxToFeed: 0 } } = useMaxToFeedWithSignature(userAddress);

    return useMemo(() => (serverSignature.maxToFeed < 0 ? 0 : serverSignature.maxToFeed / 1e8), [serverSignature]);
};
