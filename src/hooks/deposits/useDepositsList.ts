import { useMutation, UseMutationResult, useQuery, useQueryClient, UseQueryResult } from 'react-query';
import { useSelector } from 'react-redux';

import { authAddressSelector } from '$/store/selectors';
import buyEggsService, { IPaymentLog, IPaymentLogStatus } from '$/services/api/buy-eggs';

export const activeDepositsListQueryKey = (authAddress: addressId): string[] => ['active-deposits-list', authAddress];

export const useActiveDepositsList = (): UseQueryResult<IPaymentLog[]> => {
    const authAddress = useSelector(authAddressSelector);
    return useQuery(
        activeDepositsListQueryKey(authAddress),
        () =>
            buyEggsService
                .getLog(authAddress)
                .then((values) =>
                    values
                        .filter(
                            ({ status }) =>
                                status !== IPaymentLogStatus.inactiveDeposit &&
                                status !== IPaymentLogStatus.eggsTransferred,
                        )
                        .sort((a, b) => b.timeStart - a.timeStart),
                ),
        { initialData: [] },
    );
};

export const useCreateDeposit = (
    onSuccess?: (updatedDeposits?: IPaymentLog[]) => void,
): UseMutationResult<void, unknown, IPaymentLog> => {
    const authAddress = useSelector(authAddressSelector);
    const queryClient = useQueryClient();

    return useMutation((updatedDeposit: IPaymentLog) => buyEggsService.setLog(updatedDeposit), {
        onSuccess: async (_data, updatedDeposit) => {
            setTimeout(() => {
                queryClient
                    .invalidateQueries(activeDepositsListQueryKey(authAddress), {
                        refetchInactive: true,
                    })
                    .then(() => {
                        const deposits: IPaymentLog[] =
                            queryClient.getQueryData(activeDepositsListQueryKey(authAddress)) ?? [];
                        const updatedDeposits = [...deposits, updatedDeposit];
                        onSuccess?.(updatedDeposits);
                    });
            }, 400);
        },
    });
};

export const useUpdateDeposit = (onSuccess?: () => void): UseMutationResult<void, unknown, IPaymentLog> => {
    const authAddress = useSelector(authAddressSelector);
    const queryClient = useQueryClient();

    return useMutation((updatedDeposit: IPaymentLog) => buyEggsService.setLog(updatedDeposit), {
        onSuccess: () => {
            queryClient
                .invalidateQueries(activeDepositsListQueryKey(authAddress), {
                    refetchInactive: true,
                })
                .then(onSuccess);
        },
    });
};
