import { useQuery } from 'react-query';

import { AnimalType, IAnimalsParamsFromGenotype } from '$shared/types/animals';
import { ONE_HOUR } from '$shared/constants';

import caninesService from '$/services/api/canines/instance';
import ducksService from '$/services/api/ducks';
import felinesService from '$/services/api/felines/instance';
import mutantsService from '$/services/api/mutants';
import turtlesService from '$/services/api/turtles';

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

const fetchAnimalParams = async (
    animalsType: AnimalType,
    assetId?: string,
    cacheTs?: number,
    name = '',
): Promise<IAnimalsParamsFromGenotype | undefined> => {
    if (name)
        switch (animalsType) {
            case AnimalType.DUCKS: {
                const duckParameters = ducksService.getDuckParametersFromGenotype(name, { assetId, cacheTs });
                const { duckDetails, ...rest } = duckParameters;
                const animalParameters = {
                    ...rest,
                    animalDetails: duckDetails,
                };
                return animalParameters;
            }
            case AnimalType.TURTLES:
                return turtlesService.getAnimalParametersFromGenotype(name, { assetId, cacheTs });
            case AnimalType.CANINES:
                return caninesService.getAnimalParametersFromGenotype(name, { assetId, cacheTs }, animalsEnum.CANINE);
            case AnimalType.FELINES:
                return felinesService.getAnimalParametersFromGenotype(name, { assetId, cacheTs }, animalsEnum.FELINE);
            case AnimalType.MUTANTS: {
                const mutantParameters = mutantsService.getMutantParametersFromGenotype(name, { assetId, cacheTs });
                const { mutantInfo, ...rest } = mutantParameters;
                const animalParameters = {
                    ...rest,
                    animalDetails: mutantInfo,
                };
                return animalParameters;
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

    const { data } = useQuery(
        animalParamsQueryKey(cacheTs, assetId),
        () => fetchAnimalParams(animalTypeWithMtnt, assetId, cacheTs, name),
        {
            enabled: (!!assetId || !!name) && !!animalsType,
            staleTime: ONE_HOUR,
        },
    );

    return data;
};

export default useAnimalParams;
