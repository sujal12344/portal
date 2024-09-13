import { useTranslation } from 'react-i18next';
import { Dispatch, SetStateAction, useContext, useEffect, useState } from 'react';

import { IDuckParamsFromGenotype } from '$shared/types';
import { AnimalCalls, AnimalType, IAnimalsParamsFromGenotype } from '$shared/types/animals';

import useAnimalServiceByType from '$/pages/AnimalPage/hooks/useAnimalServiceByType';
import ducksService from '$/services/api/ducks';
import turtlesService from '$/services/api/turtles';

import { breedingContext } from '../../context';
import parentType from './ParentType';
import styles from './styles.module.scss';

const Shelf = ({ shelf, setShelf }: { shelf: number; setShelf: Dispatch<SetStateAction<string[]>> }): JSX.Element => {
    const { animal, isRotated } = useContext(breedingContext);
    const [inputGenesis, setInputGenesis] = useState('');
    const [animalDetails, setAnimalDetails] = useState<IDuckParamsFromGenotype | IAnimalsParamsFromGenotype>();
    const { t } = useTranslation();

    const formatterGenesis = (value: string) => {
        const genesis = value.replace(/[^A-Z]/g, '').replace(/(\D{8})(\D)/g, '$1-$2');
        setInputGenesis(genesis);
    };

    const { animal: animalService } = useAnimalServiceByType(animal);

    useEffect(() => {
        if (inputGenesis.length === 11) {
            const formattedGenotype = `${AnimalCalls[animal].acronym}-${inputGenesis}`;

            if (animal === AnimalType.DUCKS) {
                const duck = animalService.getDuckParametersFromGenotype(formattedGenotype) as IDuckParamsFromGenotype;
                setAnimalDetails(duck);
            } else if (animal === AnimalType.MUTANTS && shelf === 1) {
                const duck = ducksService.getDuckParametersFromGenotype(
                    `${AnimalCalls['DUCK'].acronym}-${inputGenesis}`,
                ) as IDuckParamsFromGenotype;
                setAnimalDetails(duck);
            } else if (animal === AnimalType.MUTANTS && shelf === 2) {
                const turtle = turtlesService.getAnimalParametersFromGenotype(
                    `${AnimalCalls['TURTLE'].acronym}-${inputGenesis}`,
                ) as IAnimalsParamsFromGenotype;
                setAnimalDetails(turtle);
            } else {
                const animalInfo = animalService.getAnimalParametersFromGenotype(
                    formattedGenotype,
                ) as IAnimalsParamsFromGenotype;
                setAnimalDetails(animalInfo);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [inputGenesis]);

    useEffect(() => {
        if (animalDetails) {
            setShelf((prev) => {
                const prevShelf = [...prev];
                prevShelf[shelf - 1] = `${AnimalCalls[animal].acronym}-${inputGenesis}`;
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
