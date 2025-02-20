import { AnimalType } from '$shared/types/animals';

export function getTextColorForBackground(animalType: AnimalType): string {
    const animalTypeMap = {
        [AnimalType.DUCKS]: 'black',
        [AnimalType.TURTLES]: 'black',
        [AnimalType.CANINES]: 'black',
        [AnimalType.FELINES]: 'black',
        [AnimalType.EAGLES]: 'white',
        [AnimalType.MUTANTS]: 'white',
    };

    return animalTypeMap[animalType];
}
