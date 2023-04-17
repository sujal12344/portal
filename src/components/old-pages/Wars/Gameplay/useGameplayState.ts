import { useEffect, useState } from 'react';

import { Gameplay } from '$shared/types';

import GameplayService from '$/services/Wars/GameplayService';

const useGameplayState = (): Gameplay => {
    const [gameplayState, setGameplayState] = useState<Gameplay>(null as any);

    useEffect(() => {
        const unsubscribe = GameplayService.subscribeForState((state) => {
            setGameplayState({ ...state });
        });

        return () => unsubscribe();
    }, []);

    return gameplayState;
};

export default useGameplayState;
