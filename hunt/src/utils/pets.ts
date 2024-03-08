import { IPetBonus } from '../types/pet';

export const PetsName = [
    'ART-PLR_BEAR',
    'ART-CAT',
    'ART-PUG',
    'ART-HAMSTER',
    'ART-DEER',
    'ART-SLEDGE',
    'ART-CRACKER',
    'ART-PINGUIN',
];

export enum Season {
    SPRING,
    SUMMER,
    AUTUMN,
    WINTER,
}

export const isInSeason = (date: Date, season: Season): boolean => {
    const month = date.getMonth();
    const day = date.getDate();

    switch (season) {
        case Season.SPRING:
            return (month > 2 && month < 6) || (month === 2 && day >= 21) || (month === 5 && day <= 20);
        case Season.SUMMER:
            return (month > 5 && month < 9) || (month === 5 && day >= 21) || (month === 8 && day <= 20);
        case Season.AUTUMN:
            return (month > 8 && month < 12) || (month === 8 && day >= 21) || (month === 11 && day <= 20);
        case Season.WINTER:
            return month < 2 || (month === 11 && day >= 21) || (month === 2 && day <= 20);
        default:
            return false;
    }
};

function createPetBonusPattern({
    additionalLimit = 0,
    additionalCapacity = 0,
    additionalSteal = 0,
    additionalRangePinguin = 0,
    additionalRangeSledge = 0,
    additionalRangeBunny = 0,
    easterEggCatchBonus = 0,
    season = null,
}): IPetBonus {
    return {
        additionalLimit,
        additionalCapacity,
        additionalSteal,
        easterEggCatchBonus,
        additionalRangePinguin,
        additionalRangeSledge,
        additionalRangeBunny,
        season,
    };
}

export const PET_BONUS_MAP = {
    'ART-PLR_BEAR': createPetBonusPattern({ additionalCapacity: 25 }),
    'ART-CAT': createPetBonusPattern({ additionalLimit: 5 }),
    'ART-PUG': createPetBonusPattern({ additionalCapacity: 5 }),
    'ART-HAMSTER': createPetBonusPattern({ additionalLimit: 3, additionalCapacity: 3 }),
    'ART-DEER': createPetBonusPattern({ additionalSteal: 0.3 }),
    'ART-SLEDGE': createPetBonusPattern({
        additionalRangeSledge: isInSeason(new Date(), Season.WINTER) ? 60 : 0,
        season: Season.WINTER,
    }),
    'ART-CRACKER': createPetBonusPattern({
        easterEggCatchBonus: isInSeason(new Date(), Season.WINTER) ? 5 : 0,
        season: Season.WINTER,
    }),
    'ART-PINGUIN': createPetBonusPattern({ additionalRangePinguin: 20 }),
    'ART-BUNNY': createPetBonusPattern({
        additionalRangeBunny: isInSeason(new Date(), Season.SUMMER) ? 30 : 0,
        season: Season.WINTER,
    }),
};

export const filterPets = (bonussesPets: IPetBonus[]): IPetBonus[] => {
    let pets = bonussesPets.filter((bonusse) => bonusse.pet);
    const petNames = new Set();

    pets = pets.filter((pet) => {
        if (petNames.has(pet.pet)) {
            return false;
        }
        petNames.add(pet.pet);
        return true;
    });

    return pets;
};
