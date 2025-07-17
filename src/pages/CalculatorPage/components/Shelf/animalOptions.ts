import { AnimalType } from '$shared/types/animals';
import { genesisGenesDucks, DUCK_COLORS } from '$shared/constants/ducks';
import { genesisGenesTurtles, TURTLE_COLORS } from '$shared/constants/turtles';
import { genesisGenesCanines, CANINE_COLORS } from '$shared/constants/canines';
import { genesisFelines, FELINE_COLORS } from '$shared/constants/felines';
import { genesisEagles, EAGLE_COLORS } from '$shared/constants/eagles';

const animalGeneColorMap = {
    [AnimalType.DUCKS]: {
        availableGeneCharacters: genesisGenesDucks,
        colorOptions: Object.keys(DUCK_COLORS),
    },
    [AnimalType.TURTLES]: {
        availableGeneCharacters: genesisGenesTurtles,
        colorOptions: Object.keys(TURTLE_COLORS),
    },
    [AnimalType.CANINES]: {
        availableGeneCharacters: genesisGenesCanines,
        colorOptions: Object.keys(CANINE_COLORS),
    },
    [AnimalType.FELINES]: {
        availableGeneCharacters: Object.keys(genesisFelines),
        colorOptions: Object.keys(FELINE_COLORS),
    },
    [AnimalType.EAGLES]: {
        availableGeneCharacters: Object.keys(genesisEagles),
        colorOptions: Object.keys(EAGLE_COLORS),
    },
};

export function getAnimalOptions(animal: AnimalType) {
    return animalGeneColorMap[animal] || { availableGeneCharacters: [], colorOptions: [] };
}
