import { useMemo } from 'react';
import { SetterOrUpdater, useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil';

import type { ITurtlesDetails } from '$shared/types';

import useAuth from '$/hooks/useAuth';
import useTurtlesForBreeding from '$/hooks/turtle/useTurtlesForBreeding';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { firstSelectedTurtleAtom, secondSelectedTurtleAtom } from './states';

export const useSelectableTurtlesForBreeding = (
    type: 'first' | 'second',
): [ITurtlesDetails[], SetterOrUpdater<ITurtlesDetails | null>] => {
    const { userAddress } = useAuth();
    const { data: userTurtles = [] } = useTurtlesForBreeding(userAddress);
    const setSelectedTurtle = useSetRecoilState(type === 'first' ? firstSelectedTurtleAtom : secondSelectedTurtleAtom);
    const otherSelectedTurtle = useRecoilValue(type === 'first' ? secondSelectedTurtleAtom : firstSelectedTurtleAtom);

    const selectableTurtle = useMemo(
        () => userTurtles.filter(({ assetId }) => otherSelectedTurtle?.assetId !== assetId),
        [userTurtles, otherSelectedTurtle],
    );

    return [selectableTurtle, setSelectedTurtle];
};

export const useSelectedTurtles = (): [
    firstSelectedTurtle: ITurtlesDetails | null,
    secondSelectedTurtle: ITurtlesDetails | null,
    discard: () => void,
] => {
    const [firstSelectedTurtle, setFirstSelectedTurtle] = useRecoilState(firstSelectedTurtleAtom);
    const [secondSelectedTurtle, setSecondSelectedTurtle] = useRecoilState(secondSelectedTurtleAtom);
    const discard = useEffectiveCallback(() => {
        setFirstSelectedTurtle(null);
        setSecondSelectedTurtle(null);
    });

    return [firstSelectedTurtle, secondSelectedTurtle, discard];
};
