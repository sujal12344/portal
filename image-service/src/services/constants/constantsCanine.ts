import { importAnimalPart } from './partImporter';
import { camelCase } from '$shared/utils';
import { animalConfigs } from './animalConfig';
import { genesisGenesCanines } from '$shared/constants/canines';

const { animal, stylePrefix, variants, parts } = animalConfigs.canine;

// Only include canine genes that have a corresponding CSS file
const availableCanineStyles = [];
const canineStyleKeys = genesisGenesCanines.filter((key) => availableCanineStyles.includes(key));

const importCanineDocking = (color: string) => ({
    styles: require(`../../assets/canines/dockings/${color}/styles.css`).default,
    image: require(`../../assets/canines/dockings/${color}/image.svg`).default,
});

export const DOCKINGS = {
    A: importCanineDocking('A'),
    B: importCanineDocking('B'),
    C: importCanineDocking('C'),
    D: importCanineDocking('D'),
};

export const CANINE_PARAMETER = parts.reduce(
    (obj, part) => {
        obj[camelCase(part)] = importAnimalPart(animal, part, variants);
        return obj;
    },
    {} as Record<string, any>,
);

export const COMMON_CANINE_STYLE = Object.fromEntries(
    canineStyleKeys.map((key) => [key, require(`../../assets/styles/CANI-${key}.css`).default]),
);
