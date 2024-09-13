import React from 'react';
import { Trans } from 'react-i18next';

import { IDuckDetailsV2 } from '$shared/types/ducks';
import { IAnimalDetailsV2 } from '$shared/types/animals';
import { ITurtleDetailsV2 } from '$shared/types/turtles';

import AnimalCard from './AnimalCard';

interface IAnimalModalBody {
    selectableAnimal: Array<IDuckDetailsV2 | IAnimalDetailsV2 | ITurtleDetailsV2> | undefined;
    path: string;
    selectAnimal: (animal: string) => void;
    selectedShelf: number;
}

const AnimalModalBody: React.FC<IAnimalModalBody> = ({
    selectableAnimal,
    path,
    selectAnimal,
    selectedShelf,
}: IAnimalModalBody): JSX.Element => (
    <>
        {selectableAnimal && selectableAnimal.length > 0 ? (
            selectableAnimal.map((animal) => (
                <AnimalCard
                    key={animal.assetId}
                    animal={animal}
                    path={path}
                    selectAnimal={selectAnimal}
                    shelf={selectedShelf}
                />
            ))
        ) : (
            <p>
                <Trans i18nKey="breeding.modal_empty_animal" />
            </p>
        )}
    </>
);

export default AnimalModalBody;
