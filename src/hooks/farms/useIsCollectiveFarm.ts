import useCollectiveFarmList from '$/hooks/farms/useCollectiveFarmList';
import useAuth from '$/hooks/useAuth';

const useIsCollectiveFarm = (): { isCollectiveFarm: boolean; isFetching: boolean } => {
    const { userAddress } = useAuth();
    const { data: collectiveFarmList = [], isFetching } = useCollectiveFarmList();

    return {
        isCollectiveFarm: collectiveFarmList.some(({ contract }) => contract === userAddress),
        isFetching,
    };
};

export default useIsCollectiveFarm;
