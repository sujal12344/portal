import useAuth from '$/hooks/useAuth';
import useCollectiveFarmList from '$/hooks/farms/useCollectiveFarmList';

const useIsCollectiveFarm = (): { isCollectiveFarm: boolean; isFetching: boolean } => {
    const { userAddress } = useAuth();
    const { data: collectiveFarmList = [], isFetching } = useCollectiveFarmList();

    return {
        isCollectiveFarm: collectiveFarmList.some(({ contract }) => contract === userAddress),
        isFetching,
    };
};

export default useIsCollectiveFarm;
