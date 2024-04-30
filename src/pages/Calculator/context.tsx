import { createContext, Dispatch, SetStateAction, useMemo, useState } from 'react';

import AnimalsType from './types';

interface BreedingContext {
    animal: AnimalsType;
    setAnimal: Dispatch<SetStateAction<AnimalsType>>;
    isRotated: AnimalsType;
    setIsRotated: Dispatch<SetStateAction<AnimalsType>>;
}

export const breedingContext = createContext({} as BreedingContext);

export const BreedingProvider = ({ children }) => {
    const [animal, setAnimal] = useState(AnimalsType.DUCKS);
    const [isRotated, setIsRotated] = useState(AnimalsType.DUCKS);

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
