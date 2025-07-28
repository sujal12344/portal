import { useQuery, UseQueryResult } from 'react-query';

import huntService from '$/services/api/duck-hunt';
import type { Config } from '$/types/hunt';

export default function useConfig(): UseQueryResult<Config> {
    return useQuery('user-config', async () => huntService.getConfig(), { staleTime: 1000, refetchOnMount: false });
}
