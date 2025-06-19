import { useEffect, useState } from 'react';

import { IInGameNumbersData } from '$shared/types/games';

import gameService from '$/services/api/game';

export const useInGameNumberData = (): IInGameNumbersData | null => {
    const [data, setData] = useState<IInGameNumbersData | null>(null);

    useEffect(() => {
        gameService.getInGameNumbersData().then(setData);
    }, []);

    return data;
};
