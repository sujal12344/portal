import useAuth from '$/hooks/useAuth';
import useMaxToFeedWithSignature from '$/hooks/baby-ducks/useMaxToFeedWithSignature';

const useFeedLimit = () => {
    const { userAddress } = useAuth();
    const { data: serverSignature = { maxToFeed: 0 }, refetch } = useMaxToFeedWithSignature(userAddress);
    const maxToFeed = serverSignature.maxToFeed < 0 ? 0 : serverSignature.maxToFeed / 1e8;

    return { maxToFeed, refetch };
};

export default useFeedLimit;
