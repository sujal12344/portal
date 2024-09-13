import { createContext, Dispatch, SetStateAction, useMemo, useState } from 'react';

import { AnimalType } from '$shared/types/animals';

/**
 * TODO: CHANGE TYPES
 */

interface BreedingContext {
    animal: AnimalType;
    setAnimal: Dispatch<SetStateAction<AnimalType>>;
    isRotated: AnimalType;
    setIsRotated: Dispatch<SetStateAction<AnimalType>>;
}

export const breedingContext = createContext({} as BreedingContext);

export const BreedingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [animal, setAnimal] = useState<AnimalType>(AnimalType.DUCKS);
    const [isRotated, setIsRotated] = useState<AnimalType>(AnimalType.DUCKS);

    const value = useMemo(
        () => ({
            animal,
            setAnimal,
            isRotated,
            setIsRotated,
        }),
        [animal, setAnimal, isRotated, setIsRotated],
    );

    return <breedingContext.Provider value={value}>{children}</breedingContext.Provider>;
};
