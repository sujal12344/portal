import { useEffect, useState } from 'react';
import axios from 'axios';
import dayjs from 'dayjs';

import { API_URL } from '$/constants';
import { formatCurrency } from '$/services/utils';
import ducksService from '$/services/api/ducks';

interface IEconomyItem {
    name: string;
    imgSrc: string;
    waves: number | string;
    usd: number | string;
    date: string;
}

const useEconomyCards = (): IEconomyItem[] => {
    const [cards, setCards] = useState<IEconomyItem[]>([]);

    useEffect(() => {
        axios.get(`${API_URL}/v1/analytics/last-purchases`).then((response) => {
            setCards(
                response.data.map((d) => {
                    const duckParameters = ducksService.getDuckParametersFromGenotype(d.duckName);
                    const amount = d.duckPrice;
                    const currency = d.eggSell ? 'EGG' : 'WAVES';

                    return {
                        name: duckParameters.duckDetails.name,
                        imgSrc: duckParameters.duckDetails.image,
                        waves: `${(amount / 1e8).toFixed(2)} ${currency}`,
                        usd: formatCurrency(d.priceInUsd),
                        date: dayjs(new Date(d.date)).format('DD MMMM, YYYY'),
                    };
                }),
            );
        });
    }, []);

    return cards;
};

export default useEconomyCards;
