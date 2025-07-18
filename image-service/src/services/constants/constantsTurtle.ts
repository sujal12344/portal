import { importAnimalPart } from './partImporter';
import { camelCase } from '$shared/utils';
import { animalConfigs } from './animalConfig';
import { genesisGenesTurtles } from '$shared/constants/turtles';

const { animal, stylePrefix, variants, parts } = animalConfigs.turtle;

// Only include turtle genes that have a corresponding CSS file
const availableTurtleStyles = ['E', 'F', 'G', 'H', 'I']; // Based on TRTL-E.css, TRTL-F.css, TRTL-G.css, TRTL-H.css, TRTL-I.css
const turtleStyleKeys = genesisGenesTurtles.filter((key) => availableTurtleStyles.includes(key));

const importTurtleBeach = (color: string) => ({
    styles: require(`../../assets/turtles/beaches/${color}/styles.css`).default,
    image: require(`../../assets/turtles/beaches/${color}/image.svg`).default,
});

export const BEACHES = {
    D: importTurtleBeach('D'),
    G: importTurtleBeach('G'),
    R: importTurtleBeach('R'),
    S: importTurtleBeach('S'),
};

export const TURTLE_PARAMETER = parts.reduce(
    (obj, part) => {
        obj[camelCase(part)] = importAnimalPart(animal, part, variants);
        return obj;
    },
    {} as Record<string, any>,
);

export const COMMON_TURTLE_STYLE = Object.fromEntries(
    turtleStyleKeys.map((key) => [key, require(`../../assets/styles/TRTL-${key}.css`).default]),
);
