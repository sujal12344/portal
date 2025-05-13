import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';

import Pagination from './Pagination';
import styles from './JackpotPage.module.scss';
import st from '../Marketplace/smarties/TabOffers/TabOffers.module.scss';

import { API_URL } from '$/constants';
import { APIJackpotResponse } from '$shared/types/jackpot';
import { IAnimalDetailsV2 } from '$shared/types/animals';
import Spinner from '$/components/common/Spinner';
import { Animal } from '$/components/Cards';
import CardsContainer from '$/components/Cards/CardsContainer';
import { ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';

const JackpotPage = () => {
    const [cards, setCards] = useState<IAnimalDetailsV2[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const { t } = useTranslation();

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    useEffect(() => {
        const fetchJackpots = async () => {
            try {
                setLoading(true);

                const { data } = await axios.get(`${API_URL}/arkimals/jackpots`);
                const { data: jackpotData, error } = data as APIJackpotResponse;

                if (error) throw new Error(`API error: ${error}`);

                if (!jackpotData || jackpotData.length === 0) {
                    setError(t('jackpot.noData'));
                    return;
                }

                setCards(jackpotData);
                setError(null);
            } catch (err) {
                setError('Failed to load jackpot data. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchJackpots();
    }, [t]);

    const indexOfLastCard = currentPage * itemsPerPage;
    const indexOfFirstCard = indexOfLastCard - itemsPerPage;
    const currentCards = cards.slice(indexOfFirstCard, indexOfLastCard);

    if (loading) {
        return <Spinner className={st.spinner} />;
    }

    if (error) {
        return <div className={styles.errorContainer}>{error}</div>;
    }

    return (
        <div className={styles.jackpotPageContainer}>
            <div className={styles.header}>
                <h1 className={styles.title}>{t('jackpot.title')}</h1>
            </div>

            {currentCards.length > 0 ? (
                <CardsContainer className={st.cardsContainer}>
                    {currentCards.map((jackpot) => (
                        <Animal
                            key={jackpot.assetId}
                            params={{ ...jackpot }}
                            animalType={ANIMAL_TYPE_BY_PREFIX[jackpot.type]}
                        />
                    ))}
                </CardsContainer>
            ) : (
                <div className={styles.noDataMessage}>{t('jackpot.noData')}</div>
            )}

            {cards.length > itemsPerPage && (
                <Pagination
                    itemsPerPage={itemsPerPage}
                    totalItems={cards.length}
                    setCurrentPage={setCurrentPage}
                    currentPage={currentPage}
                />
            )}
        </div>
    );
};

export default JackpotPage;
