import { useMemo, useCallback } from 'react';

import type { SkillNode, SkillItem } from '$/types/hunt';
import { getDirections } from '$/utils/skills';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import useSkillTree from './useSkillTree';
import useUserSkills from './useUserSkills';

type MatrixItem = SkillNode | null;

type ReturnValue = {
    data: MatrixItem[][];
    isLoading: boolean;
    refetch: () => Promise<void>;
};

const DEFAULT_MATRIX = [[]];

export default function useSkillMatrix(): ReturnValue {
    const { skills, nodeMap, defaultEnabled, isLoading } = useSkillTree();
    const { data: activatedSkillsResponse, isLoading: isSkillsLoading, refetch: refetchData } = useUserSkills();

    const refetch = useEffectiveCallback(async () => {
        await refetchData();
    });

    const getState = useCallback(
        (item: SkillItem) => {
            const activatedSkills = activatedSkillsResponse?.skills ?? [];
            const isActivated = activatedSkills.some(({ id }) => item.id === id);
            const isDefaultEnabled = defaultEnabled.includes(item.id);

            if (isActivated) {
                return 'picked';
            }

            if (isDefaultEnabled) {
                return 'enabled';
            }

            const isEnabled = activatedSkills.some(({ refs }) => refs.some((id) => item.id === id));

            return isEnabled ? 'enabled' : 'disabled';
        },
        [activatedSkillsResponse?.skills, defaultEnabled],
    );

    const matrix = useMemo(() => {
        const [maxRowIndex, maxColIndex] = skills.reduce(
            ([maxRow, maxCol], item) => {
                const [row, col] = item.position;

                return [row > maxRow ? row : maxRow, col > maxCol ? col : maxCol];
            },
            [-1, -1],
        );

        const emptyMatrix = Array(maxRowIndex + 1)
            .fill([])
            .map(() => Array<MatrixItem>(maxColIndex + 1).fill(null));

        return skills.reduce((res, node) => {
            const [row, col] = node.position;

            const item: SkillNode = {
                skill: { id: node.id, type: node.skill, bonus: node.bonus },
                directions: getDirections(node, nodeMap),
                state: getState(node),
            };

            Object.assign(res[row], { [col]: item });

            return res;
        }, emptyMatrix);
    }, [getState, skills, nodeMap]);

    if (isLoading || isSkillsLoading) {
        return { data: DEFAULT_MATRIX, isLoading: true, refetch };
    }

    return { data: matrix, isLoading: false, refetch };
}
