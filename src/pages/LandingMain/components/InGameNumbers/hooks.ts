import { useEffect, useState } from 'react';

import { IInGameNumbers } from '$shared/types/games';

import gameService from '$/services/api/game';

const useInGameCards = (): IInGameNumbers[] => {
    const [cards, setCards] = useState<IInGameNumbers[]>([]);

    useEffect(() => {
        gameService.getInGameNumbers().then(setCards);
    }, []);

    return cards;
};

export default useInGameCards;
