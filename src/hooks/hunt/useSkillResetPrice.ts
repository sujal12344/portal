import { useQuery, UseQueryResult } from 'react-query';

import userService from '$/services/api/user';

interface Props {
    currentLevel?: number;
    resetTimes?: number;
}

const skillResetKey = (currentLevel?: number, resetTimes?: number) => ['hunt-reset-skills', currentLevel, resetTimes];

export default function useSkillResetPrice({ currentLevel, resetTimes }: Props): UseQueryResult<number> {
    const enabled = typeof currentLevel !== 'undefined' && typeof resetTimes !== 'undefined';

    return useQuery(
        skillResetKey(currentLevel, resetTimes),
        async () => userService.resetSkillsMath(currentLevel ?? 0, resetTimes ?? 0),
        {
            staleTime: 10000,
            enabled,
            refetchOnMount: false,
        },
    );
}
