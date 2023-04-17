import { useMemo } from 'react';

import type { SkillId, SkillItem } from '$/types/hunt';

import useConfig from './useConfig';

type ReturnType = {
    skills: SkillItem[];
    defaultEnabled: SkillId[];
    nodeMap: Record<SkillId, SkillItem>;
    isLoading: boolean;
};

const defaultValue: ReturnType = {
    skills: [],
    defaultEnabled: [],
    nodeMap: {},
    isLoading: false,
};

export default function useSkillTree(): ReturnType {
    const { data, isLoading } = useConfig();

    const nodeMap: Record<SkillId, SkillItem> | null = useMemo(
        () => data?.skillTree.reduce((map, node) => ({ ...map, [node.id]: node }), {}) ?? null,
        [data],
    );

    if (isLoading) {
        return defaultValue;
    }

    return {
        nodeMap: nodeMap ?? defaultValue.nodeMap,
        skills: data?.skillTree ?? defaultValue.skills,
        defaultEnabled:
            data?.skillTree.filter(({ enabled }) => enabled).map(({ id }) => id) ?? defaultValue.defaultEnabled,
        isLoading,
    };
}
