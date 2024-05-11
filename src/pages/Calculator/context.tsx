import { createContext, Dispatch, SetStateAction, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';

import AnimalsType from './types';

interface BreedingContext {
    animal: AnimalsType;
    setAnimal: Dispatch<SetStateAction<AnimalsType>>;
    isRotated: AnimalsType;
    setIsRotated: Dispatch<SetStateAction<AnimalsType>>;
}

export const breedingContext = createContext({} as BreedingContext);

export const BreedingProvider = ({ children }) => {
    const location = useLocation();
    let currentAnimal = AnimalsType.DUCKS;
    if (location.state) {
        const { isDuck = true } = location.state as { isDuck?: boolean };
        currentAnimal = isDuck ? AnimalsType.DUCKS : AnimalsType.TURTLES;
    }
    const [animal, setAnimal] = useState(currentAnimal);
    const [isRotated, setIsRotated] = useState(currentAnimal);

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
