import axios from 'axios';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { API_URL } from '$/constants';
import { IAnimalDetailsV2 } from '$shared/types/animals';
import { APIJackpotResponse } from '$shared/types/jackpot';

interface UseJackpotDataReturn {
    cards: IAnimalDetailsV2[];
    isLoading: boolean;
    error: string | null;
}

export function useJackpotData(): UseJackpotDataReturn {
    const [cards, setCards] = useState<IAnimalDetailsV2[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const { t } = useTranslation<'JackpotPage', undefined>('JackpotPage');

    useEffect(() => {
        const abortController = new AbortController();

        const fetchJackpots = async () => {
            try {
                setIsLoading(true);
                setError(null);

                const { data } = await axios.get<APIJackpotResponse>(`${API_URL}/arkimals/jackpots`, {
                    signal: abortController.signal,
                });
                const { data: jackpotData, error: apiError } = data;

                if (apiError) {
                    throw new Error(`API error: ${apiError}`);
                }

                if (!jackpotData || jackpotData.length === 0) {
                    setError(t('no_data'));
                    setCards([]);
                    return;
                }

                setCards(jackpotData);
            } catch (err) {
                if (axios.isCancel(err)) {
                    return;
                }
                const errorMessage = err instanceof Error ? err.message : t('error_message');
                setError(errorMessage);
                console.error('Error fetching jackpots:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchJackpots();

        return () => {
            abortController.abort();
        };
    }, [t]);
    return { cards, isLoading, error };
}
