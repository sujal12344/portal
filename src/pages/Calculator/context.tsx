import { createContext, Dispatch, SetStateAction, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';

import AnimalsType from './types';

/**
 * TODO: CHANGE TYPES
 */

interface BreedingContext {
    /* eslint-disable @typescript-eslint/no-explicit-any */
    animal: any;
    setAnimal: Dispatch<SetStateAction<any>>;
    isRotated: any;
    setIsRotated: Dispatch<SetStateAction<any>>;
}

export const breedingContext = createContext({} as BreedingContext);

export const BreedingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const location = useLocation();
    let currentAnimal: AnimalsType.DUCKS | AnimalsType.TURTLES = AnimalsType.DUCKS;
    if (location.state) {
        const { isDuck = true } = location.state as { isDuck?: boolean };
        currentAnimal = isDuck ? AnimalsType.DUCKS : AnimalsType.TURTLES;
    }

    const [animal, setAnimal] = useState<AnimalsType.DUCKS | AnimalsType.TURTLES>(currentAnimal);
    const [isRotated, setIsRotated] = useState<AnimalsType.DUCKS | AnimalsType.TURTLES>(currentAnimal);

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
