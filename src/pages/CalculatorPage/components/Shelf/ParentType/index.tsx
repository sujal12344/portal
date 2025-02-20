import { ReactNode } from 'react';
import { TFunction } from 'react-i18next';

import { IDuckParamsFromGenotype } from '$shared/types';
import { AnimalType, IAnimalsParamsFromGenotype } from '$shared/types/animals';

import turtleShadow from '$/assets/svg/turtles/turtle-shadow.svg';
import canineShadow from '$/assets/svg/canine-shadow.svg';
import felineShadow from '$/assets/svg/feline-shadow.svg';
import eagleShadow from '$/assets/svg/eagle-shadow.svg';

import '@/styles/app/common/utils.scss';
import imageShelf from './utils/ImageShelf';
import titleShelf from './utils/TitleShelf';
import { ANIMAL_GENERATION_NAMES } from '$shared/constants';

const renderAnimal = (
    t: TFunction<'translation', undefined>,
    shelf: number,
    animal: IAnimalsParamsFromGenotype | undefined,
    type: string,
    shadow: string,
) => (
    <>
        <h4>{animal ? animal.animalDetails?.name : `${t(`breeding_calculator.${type}`)} ${shelf}`}</h4>
        <img
            src={animal ? animal.animalDetails?.image : shadow}
            alt={`${shelf === 1 ? 'first' : 'second'} ${type}`}
            style={type === 'turtle' ? { transform: 'scale(1.35)' } : {}}
        />
        {animal && ANIMAL_GENERATION_NAMES[animal.generation] && (
            <span className={ANIMAL_GENERATION_NAMES[animal.generation].color}>
                {ANIMAL_GENERATION_NAMES[animal.generation].name}
            </span>
        )}
    </>
);

const parentType = {
    [AnimalType.DUCKS]: (t, shelf, duck) => renderAnimal(t, shelf, duck, 'duck', '/ducks/hatched.svg'),
    [AnimalType.TURTLES]: (t, shelf, turtle) => renderAnimal(t, shelf, turtle, 'turtle', turtleShadow),
    [AnimalType.CANINES]: (t, shelf, canine) => renderAnimal(t, shelf, canine, 'canine', canineShadow),
    [AnimalType.FELINES]: (t, shelf, feline) => renderAnimal(t, shelf, feline, 'feline', felineShadow),
    [AnimalType.EAGLES]: (t, shelf, eagle) => renderAnimal(t, shelf, eagle, 'eagle', eagleShadow),
    [AnimalType.MUTANTS]: (t, shelf, animal: IAnimalsParamsFromGenotype | undefined) => (
        <>
            {titleShelf(t, shelf, animal)}
            {imageShelf(t, shelf, animal)}
        </>
    ),
};

export default parentType;
