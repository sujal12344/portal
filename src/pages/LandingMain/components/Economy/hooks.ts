import axios from 'axios';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';

import { API_URL } from '$/constants';
import ducksService from '$/services/api/ducks';
import { formatCurrency } from '$/services/utils';

interface IEconomyItem {
    id?: string;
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
                        id: d._id,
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
