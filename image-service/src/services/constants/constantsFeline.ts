import { importAnimalPart } from './partImporter';
import { camelCase } from '$shared/utils';
import { animalConfigs } from './animalConfig';
import { genesisGenesFelines } from '$shared/constants/eagles';

const { animal, stylePrefix, variants, parts } = animalConfigs.feline;

const importFelineBattleground = (color: string) => ({
    styles: require(`../../assets/felines/battlegrounds/${color}/styles.css`).default,
    image: require(`../../assets/felines/battlegrounds/${color}/image.svg`).default,
});

export const BATTLEGROUNDS = {
    A: importFelineBattleground('A'),
    B: importFelineBattleground('B'),
    C: importFelineBattleground('C'),
    D: importFelineBattleground('D'),
};

export const FELINE_PARAMETER = parts.reduce(
    (obj, part) => {
        obj[camelCase(part)] = importAnimalPart(animal, part, variants);
        return obj;
    },
    {} as Record<string, any>,
);

const felineStyleKeys = [...genesisGenesFelines];

export const COMMON_FELINE_STYLE = Object.fromEntries(
    felineStyleKeys.map((key) => [key, require(`../../assets/styles/${key}.css`).default]),
);
