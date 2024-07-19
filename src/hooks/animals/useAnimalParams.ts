import { useMemo } from 'react';

import { AnimalType, IAnimalsParamsFromGenotype } from '$shared/types/animals';

import caninesService from '$/services/api/canines/instance';
import felinesService from '$/services/api/felines/instance';
import turtlesService from '$/services/api/turtles';
import ducksService from '$/services/api/ducks';

interface IUseAnimalParams {
    assetId: string;
    name: string;
}

export enum animalsEnum {
    DUCK = 'duck',
    TURTLE = 'turtles',
    MUTANT = 'mutant',
    CANINE = 'canines',
    FELINE = 'felines',
}

const useAnimalParams = (
    details: IUseAnimalParams | undefined | null,
    animalsType?: AnimalType,
    options: { cacheTs?: number } = {},
): IAnimalsParamsFromGenotype | undefined => {
    const { assetId, name } = details ?? {};
    const { cacheTs } = options;

    return useMemo(() => {
        if (name) {
            switch (true) {
                case animalsType === AnimalType.DUCKS: {
                    const duckParameters = ducksService.getDuckParametersFromGenotype(name, { assetId, cacheTs });
                    const { duckDetails, ...rest } = duckParameters;
                    const animalParameters = {
                        ...rest,
                        animalDetails: duckDetails,
                    };
                    return animalParameters;
                }
                case animalsType === AnimalType.TURTLES:
                    return turtlesService.getAnimalParametersFromGenotype(name, { assetId, cacheTs });
                case animalsType === AnimalType.CANINES:
                    return caninesService.getAnimalParametersFromGenotype(
                        name,
                        { assetId, cacheTs },
                        animalsEnum.CANINE,
                    );
                case animalsType === AnimalType.FELINES:
                    return felinesService.getAnimalParametersFromGenotype(
                        name,
                        { assetId, cacheTs },
                        animalsEnum.FELINE,
                    );
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [assetId, name, cacheTs, animalsType]);
};

export default useAnimalParams;
