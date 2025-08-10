import { useQuery } from '@tanstack/react-query';

import huntService from '$/services/api/duck-hunt';

export default function useConfig() {
    return useQuery({
        queryKey: ['user-config'],
        queryFn: async () => huntService.getConfig(),
        staleTime: 1000,
        refetchOnMount: false,
    });
}
