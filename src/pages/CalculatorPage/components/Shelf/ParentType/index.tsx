import { TFunction } from 'react-i18next';
import { ReactNode } from 'react';

import { DUCK_GENERATION_NAMES, TURTLE_GENERATION_NAMES } from '$shared/constants';
import { IDuckParamsFromGenotype } from '$shared/types';
import { AnimalType, IAnimalsParamsFromGenotype } from '$shared/types/animals';
import { CANINE_GENERATION_NAMES } from '$shared/constants/canines';
import { FELINE_GENERATION_NAMES } from '$shared/constants/felines';

import turtleShadow from '$/assets/svg/turtles/turtle-shadow.svg';

import 'src/styles/app/common/utils.scss';
import titleShelf from './utils/TitleShelf';
import imageShelf from './utils/ImageShelf';

const parentType: Record<AnimalType, (t: TFunction<'translation', undefined>, shelf: number, animal) => ReactNode> = {
    [AnimalType.DUCKS]: (t, shelf, duck: IDuckParamsFromGenotype) => (
        <>
            <h4>{duck ? duck.duckDetails?.name : `${t('breeding_calculator.duck')} ${shelf}`}</h4>
            <img
                src={duck ? duck.duckDetails?.image : '/ducks/hatched.svg'}
                alt={`${shelf === 1 ? 'first' : 'second'} duck`}
            />
            {duck && DUCK_GENERATION_NAMES[duck.generation] && (
                <span className={DUCK_GENERATION_NAMES[duck.generation].color}>
                    {DUCK_GENERATION_NAMES[duck.generation].name}
                </span>
            )}
        </>
    ),
    [AnimalType.TURTLES]: (t, shelf, turtle: IAnimalsParamsFromGenotype) => (
        <>
            <h4>{turtle ? turtle.animalDetails?.name : `${t('breeding_calculator.turtle')} ${shelf}`}</h4>
            <img
                src={turtle ? turtle.animalDetails?.image : turtleShadow}
                alt={`${shelf === 1 ? 'first' : 'second'} turtle`}
                style={{ transform: 'scale(1.35)' }}
            />
            {turtle && TURTLE_GENERATION_NAMES[turtle.generation] && (
                <span className={TURTLE_GENERATION_NAMES[turtle.generation].color}>
                    {TURTLE_GENERATION_NAMES[turtle.generation].name}
                </span>
            )}
        </>
    ),
    [AnimalType.CANINES]: (t, shelf, canine: IAnimalsParamsFromGenotype) => (
        <>
            <h4>{canine ? canine.animalDetails?.name : `${t('breeding_calculator.canine')} ${shelf}`}</h4>
            <img
                src={canine ? canine.animalDetails?.image : '/img/svgIcons/question-mark.svg'}
                alt={`${shelf === 1 ? 'first' : 'second'} canine`}
                style={
                    !canine?.animalDetails?.image
                        ? {
                              filter: 'invert(1)',
                              padding: '40px',
                              border: '4px solid black',
                              borderRadius: '100%',
                              transform: 'scale(0.8)',
                          }
                        : {}
                }
            />
            {canine && CANINE_GENERATION_NAMES[canine.generation] && (
                <span className={CANINE_GENERATION_NAMES[canine.generation].color}>
                    {CANINE_GENERATION_NAMES[canine.generation].name}
                </span>
            )}
        </>
    ),
    [AnimalType.FELINES]: (t, shelf, feline: IAnimalsParamsFromGenotype) => (
        <>
            <h4>{feline ? feline.animalDetails?.name : `${t('breeding_calculator.feline')} ${shelf}`}</h4>
            <img
                src={feline ? feline.animalDetails?.image : '/img/svgIcons/question-mark.svg'}
                alt={`${shelf === 1 ? 'first' : 'second'} feline`}
                style={
                    !feline?.animalDetails?.image
                        ? {
                              filter: 'invert(1)',
                              padding: '40px',
                              border: '4px solid black',
                              borderRadius: '100%',
                              transform: 'scale(0.8)',
                          }
                        : {}
                }
            />
            {feline && FELINE_GENERATION_NAMES[feline.generation] && (
                <span className={FELINE_GENERATION_NAMES[feline.generation].color}>
                    {FELINE_GENERATION_NAMES[feline.generation].name}
                </span>
            )}
        </>
    ),
    [AnimalType.MUTANTS]: (t, shelf, animal: IDuckParamsFromGenotype | IAnimalsParamsFromGenotype) => {
        return (
            <>
                {titleShelf(t, shelf, animal)}
                {imageShelf(t, shelf, animal)}
            </>
        );
    },
};

export default parentType;
