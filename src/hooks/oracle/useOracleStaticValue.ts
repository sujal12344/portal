import { useQuery, UseQueryResult } from 'react-query';

import oracleService, { OracleData } from '$/services/api/oracle';

const useOracleStaticValue = <K extends keyof OracleData>(key: K): UseQueryResult<OracleData[K]> =>
    useQuery([`oracle-static-${key}`], async () => oracleService.getStatic(key), { staleTime: Infinity });

export default useOracleStaticValue;
