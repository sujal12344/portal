import couponsService from '$/services/api/coupons';
import { ContractBooleanData } from '$shared/types';
import { useQuery, UseQueryResult } from 'react-query';

const useCheckUserQuestProgressQueryKey = (lastProof: string, questNumber: string) => [
    'checkUserQuestProgress',
    lastProof,
    questNumber,
];

const useCheckUserQuestProgress = (
    userAddress: string,
    lastProof: string,
    questNumber?: number | string,
): UseQueryResult<ContractBooleanData[]> => {
    return useQuery(
        useCheckUserQuestProgressQueryKey(lastProof, String(questNumber)),
        async () => await couponsService.fetchUserQuestProgress(userAddress, String(questNumber ?? '')),
    );
};

export default useCheckUserQuestProgress;
