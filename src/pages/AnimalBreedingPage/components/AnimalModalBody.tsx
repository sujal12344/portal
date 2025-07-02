import React from 'react';
import { useTranslation } from 'react-i18next';

import { IAnimalDetailsV2 } from '$shared/types/animals';
import { IDuckDetailsV2 } from '$shared/types/ducks';
import { ITurtleDetailsV2 } from '$shared/types/turtles';

import AnimalCard from './AnimalCard';

interface IAnimalModalBody {
    selectableAnimal: Array<IDuckDetailsV2 | IAnimalDetailsV2 | ITurtleDetailsV2> | undefined;
    selectAnimal: (animal: string) => void;
}

const AnimalModalBody: React.FC<IAnimalModalBody> = ({
    selectableAnimal,
    selectAnimal,
}: IAnimalModalBody): JSX.Element => {
    const { t } = useTranslation('AnimalBreedingPage');
    return (
        <>
            {selectableAnimal && selectableAnimal.length > 0 ? (
                selectableAnimal.map((animal) => (
                    <AnimalCard key={animal.assetId} animal={animal} selectAnimal={selectAnimal} />
                ))
            ) : (
                <p>{t('modal_empty_animal')}</p>
            )}
        </>
    );
};

export default AnimalModalBody;
