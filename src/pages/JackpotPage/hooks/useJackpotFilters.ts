import { IAnimalDetailsV2 } from '$shared/types/animals';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ALL_TYPES_FILTER, SEARCH_DEBOUNCE_MS } from '../constants';
import { getAnimalDisplayInfo, getUniqueAnimalTypes } from '../utils';

interface UseJackpotFiltersProps {
    cards: IAnimalDetailsV2[];
}

interface UseJackpotFiltersReturn {
    filteredCards: IAnimalDetailsV2[];
    searchInput: string;
    selectedType: string;
    typeOptions: string[];
    handleSearchChange: (value: string) => void;
    handleTypeChange: (value: string) => void;
}

export function useJackpotFilters({ cards }: UseJackpotFiltersProps): UseJackpotFiltersReturn {
    const [search, setSearch] = useState<string>('');
    const [searchInput, setSearchInput] = useState<string>('');
    const [selectedType, setSelectedType] = useState<string>(ALL_TYPES_FILTER);

    useEffect(() => {
        const handler = setTimeout(() => {
            setSearch(searchInput);
        }, SEARCH_DEBOUNCE_MS);

        return () => clearTimeout(handler);
    }, [searchInput]);

    const typeOptions = useMemo(() => {
        return [ALL_TYPES_FILTER, ...getUniqueAnimalTypes(cards)];
    }, [cards]);

    const filteredCards = useMemo(() => {
        const searchLower = search.trim().toLowerCase();
        const shouldFilterBySearch = searchLower.length > 0;
        const shouldFilterByType = selectedType !== ALL_TYPES_FILTER;

        return cards.filter((card) => {
            const { displayName, displayType } = getAnimalDisplayInfo(card);

            if (shouldFilterBySearch && !displayName.toLowerCase().includes(searchLower)) {
                return false;
            }

            if (shouldFilterByType && displayType.toLowerCase() !== selectedType.toLowerCase()) {
                return false;
            }

            return true;
        });
    }, [cards, search, selectedType]);

    const handleSearchChange = useCallback((value: string) => {
        setSearchInput(value);
    }, []);

    const handleTypeChange = useCallback((value: string) => {
        setSelectedType(value);
    }, []);

    return {
        filteredCards,
        searchInput,
        selectedType,
        typeOptions,
        handleSearchChange,
        handleTypeChange,
    };
}
