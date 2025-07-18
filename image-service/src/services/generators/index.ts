export { default as generateItem } from './generateItem';
export { default as generateDuckling } from './generateDuckling';

// Unified staking item functions
export {
    default as getStakingItem,
    getPerch,
    getVPerch,
    getBeach,
    getDocking,
    getBattleground,
    getGarage,
    getMutarium,
} from './getStakingItem';

// Unified animal generation functions
export {
    default as generateAnimalFromGenotype,
    generateDuckFromGenotype,
    generateTurtleFromGenotype,
    generateCanineFromGenotype,
    generateFelineFromGenotype,
    generateMutantFromGenotype,
    generateEagleFromGenotype,
    generateBullFromGenotype,
} from './generateAnimalFromGenotype';

export { default as wrapper } from './wrapper';
