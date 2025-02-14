import { useQuery } from 'react-query';

import { AnimalConnection, AnimalType, IAnimalsParamsFromGenotype } from '$shared/types/animals';
import { ONE_HOUR } from '$shared/constants';

import caninesService from '$/services/api/canines/instance';
import ducksService from '$/services/api/ducks';
import felinesService from '$/services/api/felines/instance';
import mutantsService from '$/services/api/mutants';
import turtlesService from '$/services/api/turtles';
import { NftLocks } from '$shared/types/assets';
import { DuckConnection } from '$shared/types/ducks';
import { AllAnimalServices } from '$/types/animal';

export interface IUseAnimalParams {
    assetId: string;
    connections: Array<AnimalConnection | DuckConnection>;
    locks: NftLocks[];
    name: string;
}

const animalParamsQueryKey = (assetId = '', connections: string, locks: string) => [
    'animal-params',
    assetId,
    connections,
    locks,
];

const useAnimalParams = (
    details: IUseAnimalParams,
    animalsType?: AnimalType,
    shelf?: number | undefined,
    options: { cacheTs?: number } = {},
): IAnimalsParamsFromGenotype | undefined => {
    const { assetId, name, connections = [], locks = [] } = details ?? {};
    const { cacheTs } = options;
    let animalTypeWithMtnt;
    let animalService;
    if (animalsType === AnimalType.MUTANTS && shelf) {
        if (shelf === 1) animalTypeWithMtnt = AnimalType.DUCKS;
        else if (shelf === 2) animalTypeWithMtnt = AnimalType.TURTLES;
    } else animalTypeWithMtnt = animalsType;

    switch (animalTypeWithMtnt) {
        case AnimalType.DUCKS:
            animalService = ducksService;
            break;
        case AnimalType.TURTLES:
            animalService = turtlesService;
            break;
        case AnimalType.CANINES:
            animalService = caninesService;
            break;
        case AnimalType.FELINES:
            animalService = felinesService;
            break;
        case AnimalType.MUTANTS: {
            animalService = mutantsService;
            break;
        }
        default:
            throw new Error('Unknown animal type');
    }
    if (animalService) {
        const { data } = useQuery(
            animalParamsQueryKey(assetId, String(connections), String(locks)),
            () =>
                (animalService as AllAnimalServices).getAnimalParameters(name, assetId, connections, locks, {
                    cacheTs,
                }),
            {
                enabled: (!!assetId || !!name) && !!animalsType,
                staleTime: ONE_HOUR,
            },
        );

        return data;
    }
};

export default useAnimalParams;
