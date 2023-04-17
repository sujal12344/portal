import { useMemo } from 'react';
import { useRecoilState } from 'recoil';

import type { ItemGroupType } from '$shared/types';

import filtersAtom from '../state/filters';

const useFilteredDirectItems = <T extends { group: ItemGroupType }>(items: T[] | undefined = []): T[] => {
    const [{ cataloguePlacement }] = useRecoilState(filtersAtom);

    return useMemo(() => items.filter(({ group }) => cataloguePlacement.includes(group)), [cataloguePlacement, items]);
};

export default useFilteredDirectItems;
