import { useEffect, useState } from 'react';

import { IInGameNumbersData } from '$shared/types';

import gameService from '$/services/api/game';

// eslint-disable-next-line import/prefer-default-export
export const useInGameNumberData = (): IInGameNumbersData | null => {
    const [data, setData] = useState<IInGameNumbersData | null>(null);

    useEffect(() => {
        gameService.getInGameNumbersData().then(setData);
    }, []);

    return data;
};
