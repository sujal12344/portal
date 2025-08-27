export enum AnimalPaths {
    DUCK = 'ducks',
    TURTLE = 'turtles',
    CANINE = 'canines',
    FELINE = 'felines',
    MUTANTS = 'mutants',
    EAGLE = 'eagles',
    BULL = 'bulls',
}

export enum StakingItemName {
    DUCK = 'perches',
    TURTLE = 'beaches',
    CANINE = 'dockings',
    FELINE = 'battlegrounds',
    MUTANTS = 'mutariums',
    EAGLE = 'garages',
    BULL = 'ranches',
}

export const AnimalSubPaths: Record<AnimalPaths, { stakingItemPath: `/${AnimalPaths}/${StakingItemName}` }> =
    Object.keys(AnimalPaths).reduce(
        (acc, key) => {
            const animalPathKey = key as keyof typeof AnimalPaths;
            const stakingItemNameKey = key as keyof typeof StakingItemName;

            acc[AnimalPaths[animalPathKey]] = {
                stakingItemPath: `/${AnimalPaths[animalPathKey]}/${StakingItemName[stakingItemNameKey]}`,
            };

            return acc;
        },
        {} as Record<AnimalPaths, { stakingItemPath: `/${AnimalPaths}/${StakingItemName}` }>,
    );

export type FileNames = 'image.svg' | 'back.svg' | 'front.svg' | 'styles.css';
