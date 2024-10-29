import { useMemo } from 'react';
import { useRecoilState } from 'recoil';

import { HuntEgg } from '$shared/types';

import { selectedEggIdAtom } from '$/pages/DuckHuntMapPage/state';

import useWebSocketHuntService from '../useWebSocketHuntService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const useSelectedEgg = (): [HuntEgg | null, any] => {
    const [selectedEggId, setSelectedEggId] = useRecoilState(selectedEggIdAtom);
    const { eggs } = useWebSocketHuntService();
    const selectedEgg = useMemo(
        () => (selectedEggId ? (eggs.find(({ id }) => id === selectedEggId) ?? null) : null),
        [selectedEggId, eggs],
    );

    return [selectedEgg, setSelectedEggId];
};

export default useSelectedEgg;
