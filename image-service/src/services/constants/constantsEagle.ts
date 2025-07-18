import { importAnimalPart } from './partImporter';
import { camelCase } from '$shared/utils';
import { animalConfigs } from './animalConfig';
import { genesisGenesEagles } from '$shared/constants/felines';

const { animal, stylePrefix, variants, parts } = animalConfigs.eagle;

const eagleStyleKeys = [...genesisGenesEagles];

const importEagleGarage = (color: string) => ({
    styles: require(`../../assets/eagles/garages/${color}/styles.css`).default,
    image: require(`../../assets/eagles/garages/${color}/image.svg`).default,
});

export const GARAGES = {
    A: importEagleGarage('A'),
    B: importEagleGarage('B'),
    C: importEagleGarage('C'),
    D: importEagleGarage('D'),
};

export const EAGLE_PARAMETER = parts.reduce(
    (obj, part) => {
        obj[camelCase(part)] = importAnimalPart(animal, part, variants);
        return obj;
    },
    {} as Record<string, any>,
);

export const COMMON_EAGLE_STYLE = Object.fromEntries(
    eagleStyleKeys.map((key) => [key, require(`../../assets/styles/${key}.css`).default]),
);
