import { useTranslation } from 'react-i18next';
import { Dispatch, SetStateAction, useContext, useEffect, useState } from 'react';

import { IDuckParamsFromGenotype, ITurtleParamsFromGenotype } from '$shared/types';

import ducksService from '$/services/api/ducks';
import turtlesService from '$/services/api/turtles';

import { breedingContext } from '../../context';
import parentType from './ParentType';
import styles from './styles.module.scss';
import AnimalsType from '../../types';

const Shelf = ({ shelf, setShelf }: { shelf: number; setShelf: Dispatch<SetStateAction<string[]>> }) => {
    const { animal, isRotated } = useContext(breedingContext);
    const [inputGenesis, setInputGenesis] = useState('');
    const [animalDetails, setAnimalDetails] = useState<IDuckParamsFromGenotype | ITurtleParamsFromGenotype>();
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
            } else {
                const turtle = turtlesService.getTurtleParametersFromGenotype(
                    `TURTLE-${inputGenesis}`,
                ) as ITurtleParamsFromGenotype;
                setAnimalDetails(turtle);
                if (turtle) {
                    setShelf((prev) => {
                        const prevShelf = [...prev];
                        prevShelf[shelf - 1] = `TURTLE-${inputGenesis}`;
                        return prevShelf;
                    });
                }
            }
        }
        //eslint-disable-next-line react-hooks/exhaustive-deps
    }, [inputGenesis]);

    useEffect(() => {
        setAnimalDetails(undefined);
        setInputGenesis('');
        setShelf([]);
        //eslint-disable-next-line react-hooks/exhaustive-deps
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
