import { importAnimalPart } from './partImporter';
import { camelCase } from '$shared/utils';
import { animalConfigs } from './animalConfig';

const { animal, stylePrefix, variants, parts } = animalConfigs.bull;

export const BULL_PARAMETER = parts.reduce(
    (obj, part) => {
        obj[camelCase(part)] = importAnimalPart(animal, part, variants);
        return obj;
    },
    {} as Record<string, any>,
);

// Only include bull genes that have a corresponding CSS file
const availableBullStyles = ['A', 'B', 'C', 'D']; // Based on BULL-A.css, BULL-B.css, BULL-C.css, BULL-D.css
const bullStyleKeys = availableBullStyles;

export const COMMON_BULL_STYLE = Object.fromEntries(
    bullStyleKeys.map((key) => [key, require(`../../assets/styles/BULL-${key}.css`).default]),
);
