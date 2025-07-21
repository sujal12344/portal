import { useQuery } from '@tanstack/react-query';

import oracleService, { OracleData } from '$/services/api/oracle';

const useOracleStaticValue = <K extends keyof OracleData>(key: K) =>
    useQuery({
        queryKey: ['oracle-static', key],
        queryFn: async () => (await oracleService.getStatic(key)) as unknown as OracleData[K],
        staleTime: Infinity,
    });

export default useOracleStaticValue;
