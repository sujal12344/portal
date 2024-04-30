import { useMemo } from 'react';
import { SetterOrUpdater, useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil';

import type { IDuckDetails } from '$shared/types';

import useAuth from '$/hooks/useAuth';
import useDucksForBreeding from '$/hooks/duck/useDucksForBreeding';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { firstSelectedDuckAtom, secondSelectedDuckAtom } from './states';

export const useSelectableDucksForBreeding = (
    type: 'first' | 'second',
): [IDuckDetails[], SetterOrUpdater<IDuckDetails | null>] => {
    const { userAddress } = useAuth();
    const { data: userDucksV2 = [] } = useDucksForBreeding(userAddress);
    const userDucks = userDucksV2 as unknown as IDuckDetails[];
    const setSelectedDuck = useSetRecoilState(type === 'first' ? firstSelectedDuckAtom : secondSelectedDuckAtom);
    const otherSelectedDuck = useRecoilValue(type === 'first' ? secondSelectedDuckAtom : firstSelectedDuckAtom);

    const selectableDuck = useMemo(
        () => userDucks.filter(({ assetId }) => otherSelectedDuck?.assetId !== assetId),
        [userDucks, otherSelectedDuck],
    );

    return [selectableDuck, setSelectedDuck];
};

export const useSelectedDucks = (): [
    firstSelectedDuck: IDuckDetails | null,
    secondSelectedDuck: IDuckDetails | null,
    discard: () => void,
] => {
    const [firstSelectedDuck, setFirstSelectedDuck] = useRecoilState(firstSelectedDuckAtom);
    const [secondSelectedDuck, setSecondSelectedDuck] = useRecoilState(secondSelectedDuckAtom);
    const discard = useEffectiveCallback(() => {
        setFirstSelectedDuck(null);
        setSecondSelectedDuck(null);
    });

    return [firstSelectedDuck, secondSelectedDuck, discard];
};
