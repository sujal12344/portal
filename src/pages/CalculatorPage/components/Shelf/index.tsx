import { Dispatch, SetStateAction, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AnimalCalls, AnimalType, IAnimalsParamsFromGenotype } from '$shared/types/animals';
import { ANIMAL_GENERATIONS } from '$shared/constants/animal';

import useAnimalServiceByType from '$/pages/AnimalPage/hooks/useAnimalServiceByType';

import { breedingContext } from '../../context';
import parentType from './parentType';
import styles from './styles.module.scss';
import { getAnimalOptions } from './animalOptions';

const Shelf = ({ shelf, setShelf }: { shelf: number; setShelf: Dispatch<SetStateAction<string[]>> }): JSX.Element => {
    const { animal, isRotated } = useContext(breedingContext);
    const [mutantParentType, setMutantParentType] = useState<AnimalType>(AnimalType.DUCKS);
    const [currentAnimalType, setCurrentAnimalType] = useState<AnimalType>(animal);
    const [inputGenesis, setInputGenesis] = useState('');
    const [animalDetails, setAnimalDetails] = useState<IAnimalsParamsFromGenotype>();
    const { t } = useTranslation();
    // For MUTANT shelves, allow user to select parent type
    // Use selected parent type for mutant shelves
    const { availableGeneCharacters, colorOptions } =
        animal === AnimalType.MUTANTS ? getAnimalOptions(mutantParentType) : getAnimalOptions(animal);

    // Generation and color options for 9th and 10th value
    const generationOptions = ANIMAL_GENERATIONS;

    // Helper to add gene character
    const handleGeneButtonClick = (char: string) => {
        // Only allow up to 8 gene characters before dash
        const current = inputGenesis.replace(/-/g, '');
        if (current.length < 8) {
            setInputGenesis((prev) => {
                const raw = prev.replace(/-/g, '');
                const next = raw + char;
                if (next.length === 8) {
                    return next + '-';
                }
                return next;
            });
        }
    };

    // Helper to add generation (9th) and color (10th) character
    const handleGenColorButtonClick = (char: string, pos: number) => {
        // pos: 0 for generation (9th), 1 for color (10th)
        setInputGenesis((prev) => {
            let [genes, rest = ''] = prev.split('-');
            if (genes.length !== 8) return prev; // Only allow if 8 genes
            let gen = rest[0] || '';
            let color = rest[1] || '';
            if (pos === 0) gen = char;
            if (pos === 1) color = char;
            return `${genes}-${gen}${color}`;
        });
    };

    const formatterGenesis = (value: string) => {
        const genesis = value.replace(/[^A-Z]/g, '').replace(/(\D{8})(\D)/g, '$1-$2');
        setInputGenesis(genesis);
    };

    const { animal: animalService } = useAnimalServiceByType(currentAnimalType);

    const changeMutantParentType = (value) => {
        setMutantParentType(value as AnimalType);
        setInputGenesis('');
        setAnimalDetails(undefined);
    };

    useEffect(() => {
        setCurrentAnimalType(animal === AnimalType.MUTANTS ? mutantParentType : animal);
    }, [animal, mutantParentType]);

    useEffect(() => {
        if (inputGenesis.length === 11) {
            const formattedGenotype = `${AnimalCalls[currentAnimalType].acronym}-${inputGenesis}`;
            const animalInfo = animalService.getAnimalParametersFromGenotype(formattedGenotype);
            setAnimalDetails(animalInfo);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [inputGenesis]);

    useEffect(() => {
        if (animalDetails) {
            setShelf((prev) => {
                const prevShelf = [...prev];
                prevShelf[shelf - 1] = `${AnimalCalls[currentAnimalType].acronym}-${inputGenesis}`;
                return prevShelf;
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [animalDetails]);

    useEffect(() => {
        setAnimalDetails(undefined);
        setInputGenesis('');
        setShelf([]);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [animal]);

    return (
        <div
            key={isRotated}
            className={`${styles.shelfContainer} ${inputGenesis.length === 11 ? '' : 'xmas-bg-dark'}`}
            style={animalDetails?.fullColor ? { backgroundColor: `#${animalDetails.fullColor}` } : {}}
        >
            {animal === AnimalType.MUTANTS && (
                <select
                    value={mutantParentType}
                    onChange={(e) => changeMutantParentType(e.target.value)}
                    className={`${styles.parentTypeSelect} action-button-event border-0`}
                    style={{ marginBottom: 8 }}
                >
                    {Object.values(AnimalType)
                        .filter((type) => type !== AnimalType.MUTANTS)
                        .map((type) => (
                            <option value={type} key={type}>
                                {type}
                            </option>
                        ))}
                </select>
            )}
            {parentType[currentAnimalType](t, shelf, animalDetails)}
            <div className={styles.inputContainer}>
                <input
                    type="text"
                    placeholder="XXXXXXXX-XX"
                    className={`${styles.inputGenesis} input-field-event`}
                    maxLength={11}
                    value={inputGenesis}
                    onChange={({ target }) => formatterGenesis(target.value.toUpperCase())}
                    disabled
                />
                <button
                    className={`${styles.clearButton} action-button-event`}
                    style={{ marginLeft: 8 }}
                    onClick={() => {
                        setInputGenesis('');
                        setAnimalDetails(undefined);
                    }}
                    type="button"
                >
                    Clear
                </button>
            </div>

            {/* 9th value (generation) buttons, only show after 8 genes are filled */}
            {inputGenesis.replace(/-/g, '').length < 8 && (
                <div>
                    <p className={styles.buttonBoardLabel}>GeneType:</p>
                    <div className={styles.geneButtonBoard}>
                        {availableGeneCharacters.map((character) => (
                            <button
                                key={character}
                                className={`${styles.geneButton} action-button-event`}
                                onClick={() => handleGeneButtonClick(character)}
                                disabled={inputGenesis.replace(/-/g, '').length >= 8}
                            >
                                {character}
                            </button>
                        ))}
                    </div>
                </div>
            )}
            {inputGenesis.replace(/-/g, '').length >= 8 && (
                <>
                    {' '}
                    <div>
                        <p className={styles.buttonBoardLabel}>Generation:</p>
                        <div className={styles.geneButtonBoard}>
                            {generationOptions.map((character) => (
                                <button
                                    key={character}
                                    className={`${styles.geneButton} action-button-event`}
                                    onClick={() => handleGenColorButtonClick(character, 0)}
                                    disabled={inputGenesis.split('-')[1]?.[0] === character}
                                >
                                    {character}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <p className={styles.buttonBoardLabel}>Color:</p>
                        <div className={styles.geneButtonBoard}>
                            {colorOptions.map((character) => (
                                <button
                                    key={character}
                                    className={`${styles.geneButton} action-button-event`}
                                    onClick={() => handleGenColorButtonClick(character, 1)}
                                    disabled={inputGenesis.split('-')[1]?.[1] === character}
                                >
                                    {character}
                                </button>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Shelf;
