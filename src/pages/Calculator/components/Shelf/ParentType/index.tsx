import { TFunction } from 'react-i18next';
import { ReactNode } from 'react';

import { DUCK_GENERATION_NAMES, TURTLE_GENERATION_NAMES } from '$shared/constants';
import { IDuckParamsFromGenotype, ITurtleParamsFromGenotype } from '$shared/types';

import turtleShadow from '$/assets/svg/turtles/turtle-shadow.svg';
import AnimalsType from '$/pages/Calculator/types';

import 'src/styles/app/common/utils.scss';

const parentType: Record<AnimalsType, (t: TFunction<'translation', undefined>, shelf: number, animal) => ReactNode> = {
    [AnimalsType.DUCKS]: (t, shelf, duck: IDuckParamsFromGenotype) => (
        <>
            <h4>{duck ? duck.duckDetails?.name : `${t('breeding_calculator.duck')} ${shelf}`} </h4>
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
    [AnimalsType.TURTLES]: (t, shelf, turtle: ITurtleParamsFromGenotype) => (
        <>
            <h4>{turtle ? turtle.turtleDetails?.name : `${t('breeding_calculator.turtle')} ${shelf}`}</h4>
            <img
                src={turtle ? turtle.turtleDetails?.image : turtleShadow}
                alt={`${shelf === 1 ? 'first' : 'second'} duck`}
                style={{ transform: 'scale(1.35)' }}
            />
            {turtle && TURTLE_GENERATION_NAMES[turtle.generation] && (
                <span className={TURTLE_GENERATION_NAMES[turtle.generation].color}>
                    {TURTLE_GENERATION_NAMES[turtle.generation].name}
                </span>
            )}
        </>
    ),
};

export default parentType;
