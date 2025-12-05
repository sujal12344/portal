import { useQuery } from '@tanstack/react-query';

import { ONE_HOUR } from '$shared/constants';
import { AnimalType, IAnimalsParamsFromGenotype } from '$shared/types/animals';

import bullsService from '$/services/api/bulls';
import caninesService from '$/services/api/canines';
import ducksService from '$/services/api/ducks';
import eaglesService from '$/services/api/eagles';
import felinesService from '$/services/api/felines';
import mutantsService from '$/services/api/mutants';
import turtlesService from '$/services/api/turtles';

interface IUseAnimalParams {
    assetId: string;
    name: string;
}

export enum animalsEnum {
    DUCK = 'duck',
    TURTLE = 'turtles',
    CANINE = 'canines',
    FELINE = 'felines',
    EAGLE = 'eagles',
    BULL = 'bulls',
}

const fetchAnimalParams = async (
    animalsType: AnimalType,
    assetId?: string,
    cacheTs?: number,
    name = '',
): Promise<IAnimalsParamsFromGenotype | undefined> => {
    if (name)
        switch (animalsType) {
            case AnimalType.DUCKS:
                return ducksService.getAnimalParametersFromGenotype(name, { assetId, cacheTs });
            case AnimalType.TURTLES:
                return turtlesService.getAnimalParametersFromGenotype(name, { assetId, cacheTs });
            case AnimalType.CANINES:
                return caninesService.getAnimalParametersFromGenotype(name, { assetId, cacheTs }, animalsEnum.CANINE);
            case AnimalType.FELINES:
                return felinesService.getAnimalParametersFromGenotype(name, { assetId, cacheTs }, animalsEnum.FELINE);
            case AnimalType.EAGLES:
                return eaglesService.getAnimalParametersFromGenotype(name, { assetId, cacheTs }, animalsEnum.EAGLE);
            case AnimalType.BULLS:
                return bullsService.getAnimalParametersFromGenotype(name, { assetId, cacheTs }, animalsEnum.BULL);
            case AnimalType.MUTANTS: {
                return mutantsService.getAnimalParametersFromGenotype(name, { assetId, cacheTs });
            }
            default:
                throw new Error('Unknown animal type');
        }
};
const animalParamsQueryKey = (cacheTs: number | undefined, assetId = '') => [
    'animal-params',
    assetId,
    String(cacheTs || ''),
];

const useAnimalParams = (
    details: IUseAnimalParams | undefined | null,
    animalsType?: AnimalType,
    shelf?: number | undefined,
    options: { cacheTs?: number } = {},
): IAnimalsParamsFromGenotype | undefined => {
    const { assetId, name } = details ?? {};
    const { cacheTs } = options;
    let animalTypeWithMtnt;

    if (animalsType === AnimalType.MUTANTS && shelf) {
        if (shelf === 1) animalTypeWithMtnt = AnimalType.DUCKS;
        else if (shelf === 2) animalTypeWithMtnt = AnimalType.TURTLES;
    } else animalTypeWithMtnt = animalsType;

    const { data } = useQuery({
        queryKey: animalParamsQueryKey(cacheTs, assetId),
        queryFn: async () => fetchAnimalParams(animalTypeWithMtnt, assetId, cacheTs, name),
        enabled: (!!assetId || !!name) && !!animalsType,
        staleTime: ONE_HOUR,
    });

    return data;
};

export default useAnimalParams;
