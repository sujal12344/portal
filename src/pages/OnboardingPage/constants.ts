import { AnimalType } from '$shared/types/animals';

const Slides = (() => {
    let counter = 0;

    return {
        WELCOME: counter++,
        EGG: counter++,
        CORE_TEAM_1: counter++,
        ...Object.fromEntries(Object.keys(AnimalType).map((key) => [key, counter++])),
        WAVES: counter++,
        QUESTS_INTRODUCTION: counter++,
        QUEST_1: counter++,
        GENOTYPE: counter++,
        GENERATION: counter++,
        COLOR: counter++,
        RARITY: counter++,
        BREEDABILITY: counter++,
        FARMING: counter++,
        QUEST_2: counter++,
        DUCKLING: counter++,
        QUEST_3: counter++,
        NEXT_STEP: counter++,
    };
})();

export const skipSlides = [String(Slides.QUEST_1), String(Slides.QUEST_2), String(Slides.QUEST_3)];

export default Slides;
