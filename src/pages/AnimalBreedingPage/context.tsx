/* eslint-disable @typescript-eslint/no-explicit-any */
import { createContext, Dispatch, FC, ReactNode, SetStateAction, useMemo, useState } from 'react';

import { Duckling } from '$shared/types';

interface BreedingContext {
    openAnimalModal: boolean;
    setOpenAnimalModal: Dispatch<SetStateAction<boolean>>;
    selectedFirstAnimal: any;
    setSelectedFirstAnimal: Dispatch<SetStateAction<any>>;
    selectedSecondAnimal: any;
    setSelectedSecondAnimal: Dispatch<SetStateAction<any>>;
    selectedShelf: any;
    setSelectedShelf: Dispatch<SetStateAction<any>>;
    bornDuckling: Duckling | null;
    setBornDuckling: Dispatch<SetStateAction<Duckling | null>>;
    refetchBreedingCards: boolean;
    setRefetchBreedingCards: Dispatch<SetStateAction<boolean>>;
}

export const breedingContext = createContext({} as BreedingContext);

export const BreedingProvider: FC<{ children: React.ReactNode }> = ({ children }) => {
    const [selectedFirstAnimal, setSelectedFirstAnimal] = useState<any>();
    const [selectedSecondAnimal, setSelectedSecondAnimal] = useState<any>();
    const [selectedShelf, setSelectedShelf] = useState<any>();
    const [openAnimalModal, setOpenAnimalModal] = useState(false);
    const [refetchBreedingCards, setRefetchBreedingCards] = useState(false);
    const [bornDuckling, setBornDuckling] = useState<Duckling | null>(null);

    const value = useMemo(
        () => ({
            openAnimalModal,
            setOpenAnimalModal,
            selectedFirstAnimal,
            setSelectedFirstAnimal,
            selectedSecondAnimal,
            setSelectedSecondAnimal,
            bornDuckling,
            setBornDuckling,
            selectedShelf,
            setSelectedShelf,
            refetchBreedingCards,
            setRefetchBreedingCards,
        }),
        [openAnimalModal, selectedFirstAnimal, selectedSecondAnimal, selectedShelf, bornDuckling, refetchBreedingCards],
    );
    return <breedingContext.Provider value={value}> {children} </breedingContext.Provider>;
};

interface ClaimContext {
    openFixGeneModal: boolean;
    setOpenFixGeneModal: Dispatch<SetStateAction<boolean>>;
    animal: any;
    setAnimal: Dispatch<SetStateAction<any>>;
    updatePageData: any;
    setUpdatePageData: Dispatch<SetStateAction<any>>;
}

export const claimContext = createContext({} as ClaimContext);

export const ClaimProvider: FC<{ children: ReactNode }> = ({ children }) => {
    const [openFixGeneModal, setOpenFixGeneModal] = useState(false);
    const [animal, setAnimal] = useState(null);
    const [updatePageData, setUpdatePageData] = useState();

    const value = useMemo(
        () => ({
            openFixGeneModal,
            setOpenFixGeneModal,
            animal,
            setAnimal,
            updatePageData,
            setUpdatePageData,
        }),
        [openFixGeneModal, animal, updatePageData],
    );

    return <claimContext.Provider value={value}> {children} </claimContext.Provider>;
};
