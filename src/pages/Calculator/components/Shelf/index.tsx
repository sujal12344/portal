import { useTranslation } from 'react-i18next';
import { Dispatch, SetStateAction, useContext, useEffect, useState } from 'react';

import { IDuckParamsFromGenotype } from '$shared/types';
import { IAnimalsParamsFromGenotype } from '$shared/types/animals';

import ducksService from '$/services/api/ducks';
import turtlesService from '$/services/api/turtles';
import caninesService from '$/services/api/canines/instance';
import felinesService from '$/services/api/felines/instance';

import { breedingContext } from '../../context';
import parentType from './ParentType';
import styles from './styles.module.scss';
import AnimalsType from '../../types';

const Shelf = ({ shelf, setShelf }: { shelf: number; setShelf: Dispatch<SetStateAction<string[]>> }): JSX.Element => {
    const { animal, isRotated } = useContext(breedingContext);
    const [inputGenesis, setInputGenesis] = useState('');
    const [animalDetails, setAnimalDetails] = useState<IDuckParamsFromGenotype | IAnimalsParamsFromGenotype>();
    const { t } = useTranslation();

    const formatterGenesis = (value: string) => {
        const genesis = value.replace(/[^A-Z]/g, '').replace(/(\D{8})(\D)/g, '$1-$2');
        setInputGenesis(genesis);
    };

    useEffect(() => {
        if (inputGenesis.length === 11) {
            if (animal === AnimalsType.DUCKS) {
                const duck = ducksService.getDuckParametersFromGenotype(
                    `DUCK-${inputGenesis}`,
                ) as IDuckParamsFromGenotype;
                setAnimalDetails(duck);
                if (duck) {
                    setShelf((prev) => {
                        const prevShelf = [...prev];
                        prevShelf[shelf - 1] = `DUCK-${inputGenesis}`;
                        return prevShelf;
                    });
                }
            } else if (animal === AnimalsType.TURTLES) {
                const turtle = turtlesService.getAnimalParametersFromGenotype(
                    `TRTL-${inputGenesis}`,
                ) as IAnimalsParamsFromGenotype;
                setAnimalDetails(turtle);
                if (turtle) {
                    setShelf((prev) => {
                        const prevShelf = [...prev];
                        prevShelf[shelf - 1] = `TRTL-${inputGenesis}`;
                        return prevShelf;
                    });
                }
            } else if (animal === AnimalsType.CANINES) {
                const canine = caninesService.getAnimalParametersFromGenotype(
                    `CANI-${inputGenesis}`,
                ) as IAnimalsParamsFromGenotype;
                setAnimalDetails(canine);
                if (canine) {
                    setShelf((prev) => {
                        const prevShelf = [...prev];
                        prevShelf[shelf - 1] = `FELI-${inputGenesis}`;
                        return prevShelf;
                    });
                }
            } else if (animal === AnimalsType.FELINES) {
                const feline = felinesService.getAnimalParametersFromGenotype(
                    `FELI-${inputGenesis}`,
                ) as IAnimalsParamsFromGenotype;
                setAnimalDetails(feline);
                if (feline) {
                    setShelf((prev) => {
                        const prevShelf = [...prev];
                        prevShelf[shelf - 1] = `CANI-${inputGenesis}`;
                        return prevShelf;
                    });
                }
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [inputGenesis]);

    useEffect(() => {
        setAnimalDetails(undefined);
        setInputGenesis('');
        setShelf([]);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [animal]);

    return (
        <div
            key={isRotated}
            className={styles.shelfContainer}
            style={animalDetails?.fullColor ? { backgroundColor: `#${animalDetails.fullColor}` } : {}}
        >
            {parentType[animal](t, shelf, animalDetails)}
            <div>
                <input
                    type="text"
                    placeholder="XXXXXXXX-XX"
                    className={styles.inputGenesis}
                    maxLength={11}
                    value={inputGenesis}
                    onChange={({ target }) => formatterGenesis(target.value.toUpperCase())}
                />
            </div>
        </div>
    );
};

export default Shelf;
