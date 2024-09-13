import { UseQueryResult, useQuery } from 'react-query';

import mutantsService from '$/services/api/mutants';

export const testMutantsQueryKey = (): string[] => ['breeding-mutants'];
/*
mutantsService.getReadyMutants('3P44yqcpfhPF2iC1nptm2ZJCTaN7VYhz9og', {
    getOnSale: true,
    getCanBreedStatus: true,
    getFreeMutants: true,
    getOnMutarium: true,
    mutantsService.getOneMutantDetails(`CnCpidK3w2maxJHQZcyjCEmoiSwRkZfJjduWdynpDGgd`);
    mutantsService.getReadyMutants('3P8gsxa1xt1xSjDP4HR728y7o9QQginK2eU');
});*/

const useTestMutants = (): UseQueryResult<unknown> => {
    const queryKey = testMutantsQueryKey();

    const queryFn = () => mutantsService.getOneMutantDetails(`68hN97NwN5o6zzvwXTkWZ72T8rVchzdn6Ubiysgn2UJT`);
    return useQuery(queryKey, queryFn, { staleTime: Infinity });
};

export default useTestMutants;
