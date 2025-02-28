import { useEffect, useState } from 'react';

import { Gameplay } from '$shared/types';

import GameplayService from '$/services/Wars/GameplayService';

const useGameplayState = (): Gameplay => {
    const [gameplayState, setGameplayState] = useState<Gameplay>({} as Gameplay);

    useEffect(() => {
        const unsubscribe = GameplayService.subscribeForState((state) => {
            console.log('gameplayState - 3', state);
            setGameplayState({ ...state });
        });

        return () => unsubscribe();
    }, []);

    return gameplayState;
};

export default useGameplayState;
