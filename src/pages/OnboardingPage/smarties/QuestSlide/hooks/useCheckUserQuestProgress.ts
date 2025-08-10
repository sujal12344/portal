import couponsService from '$/services/api/coupons';
import { useQuery } from '@tanstack/react-query';

const useCheckUserQuestProgressQueryKey = (lastProof: string, questNumber: string) => [
    'checkUserQuestProgress',
    lastProof,
    questNumber,
];

const useCheckUserQuestProgress = (userAddress: string, lastProof: string, questNumber?: number | string) => {
    return useQuery({
        queryKey: useCheckUserQuestProgressQueryKey(lastProof, String(questNumber)),
        queryFn: async () => couponsService.fetchUserQuestProgress(userAddress, String(questNumber ?? '')),
        enabled: !!userAddress && !!questNumber,
    });
};

export default useCheckUserQuestProgress;
