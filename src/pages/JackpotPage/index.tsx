import { useState, useEffect, useMemo } from 'react';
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
import ducksService from '$/services/api/ducks';
import { ANIMAL_PREFIXES } from '$shared/enums/animals_prefixes';
import { AnimalType } from '$shared/types/animals';
import turtlesService from '$/services/api/turtles';
import caninesService from '$/services/api/canines/instance';
import felinesService from '$/services/api/felines/instance';
import eaglesService from '$/services/api/eagles';
import mutantsService from '$/services/api/mutants';

// List of user-friendly animal type names (lowercase)
const ANIMAL_TYPE_NAMES = [
    'duck',
    'turtle',
    'canine',
    'feline',
    'mutant',
    'eagle',
    // add more as needed
];

const ANIMAL_SERVICE_MAP = {
    [AnimalType.TURTLES]: turtlesService,
    [AnimalType.CANINES]: caninesService,
    [AnimalType.FELINES]: felinesService,
    [AnimalType.MUTANTS]: mutantsService,
    [AnimalType.EAGLES]: eaglesService,
    // Add more as needed
};

const JackpotPage = () => {
    const [cards, setCards] = useState<IAnimalDetailsV2[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [selectedType, setSelectedType] = useState('all');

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

    // Debounce search input
    useEffect(() => {
        const handler = setTimeout(() => {
            setSearch(searchInput);
        }, 200);
        return () => clearTimeout(handler);
    }, [searchInput]);

    // Helper to get display name/type as shown on the card
    function getDisplayInfo(card) {
        let animalType = card.type;
        const prefixToType = Object.entries(ANIMAL_PREFIXES).reduce((acc, [key, value]) => {
            acc[value] = key;
            return acc;
        }, {});
        if (prefixToType[card.type]) {
            animalType = ANIMAL_TYPE_BY_PREFIX[card.type] || card.type;
        }
        let displayName = card.name;
        const displayType = animalType.charAt(0) + animalType.slice(1).toLowerCase();
        try {
            if (animalType === AnimalType.DUCKS) {
                const parts = card.name.split('-');
                const genoType = parts[1];
                displayName = ducksService.getDuckNameFromGene(genoType);
            } else if (ANIMAL_SERVICE_MAP[animalType]) {
                const params = ANIMAL_SERVICE_MAP[animalType].getAnimalParameters(
                    card.name,
                    card.assetId,
                    card.connections,
                    card.locks,
                );
                displayName = params.animalDetails.name;
            }
        } catch (e) {
            // fallback to defaults
        }
        return { displayName, displayType };
    }

    // New: get all unique types from cards for select options
    const typeOptions = useMemo(() => {
        const types = new Set(cards.map((card) => ANIMAL_TYPE_BY_PREFIX[card.type] || card.type));
        return ['all', ...Array.from(types)];
    }, [cards]);

    const filteredCards = useMemo(() => {
        let filtered = cards;
        if (search.trim()) {
            filtered = filtered.filter((card) => {
                const { displayName } = getDisplayInfo(card);
                return displayName.toLowerCase().includes(search.trim().toLowerCase());
            });
        }
        if (selectedType !== 'all') {
            filtered = filtered.filter((card) => {
                const { displayType } = getDisplayInfo(card);
                return displayType.toLowerCase() === selectedType.toLowerCase();
            });
        }
        return filtered;
    }, [cards, search, selectedType]);

    const indexOfLastCard = currentPage * itemsPerPage;
    const indexOfFirstCard = indexOfLastCard - itemsPerPage;
    const currentCards = filteredCards.slice(indexOfFirstCard, indexOfLastCard);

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
                <div className={styles.searchBoxWrapper} style={{ display: 'flex', gap: 8 }}>
                    <input
                        className={styles.searchBox}
                        type="text"
                        placeholder={t('jackpot.search_placeholder', { defaultValue: 'Search by name...' })}
                        value={searchInput}
                        onChange={(e) => {
                            setSearchInput(e.target.value);
                            setCurrentPage(1);
                        }}
                    />
                    <select
                        className={styles.typeSelect}
                        value={selectedType}
                        onChange={(e) => {
                            setSelectedType(e.target.value);
                            setCurrentPage(1);
                        }}
                    >
                        {typeOptions.map((type) => (
                            <option key={type} value={type}>
                                {type === 'all'
                                    ? t('jackpot.all_types', { defaultValue: 'All' })
                                    : type.charAt(0).toUpperCase() + type.slice(1)}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Search box */}

            {currentCards.length > 0 ? (
                <CardsContainer className={st.cardsContainer}>
                    {currentCards.map((jackpot) => (
                        <Animal
                            key={jackpot.assetId}
                            params={{ ...jackpot }}
                            animalType={ANIMAL_TYPE_BY_PREFIX[jackpot.type]}
                            buttonText={t('jackpot.details', { defaultValue: 'Details' })}
                        />
                    ))}
                </CardsContainer>
            ) : (
                <div className={styles.noDataMessage}>{t('jackpot.noData')}</div>
            )}

            {filteredCards.length > itemsPerPage && (
                <Pagination
                    itemsPerPage={itemsPerPage}
                    totalItems={filteredCards.length}
                    setCurrentPage={setCurrentPage}
                    currentPage={currentPage}
                />
            )}
        </div>
    );
};

export default JackpotPage;
