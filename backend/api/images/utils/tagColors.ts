export const getRarityColor = (rarity) => {
    let rarityColor = '#ac90b5';

    if (rarity === 100) {
        rarityColor = '#5406d1';
    } else if (rarity > 70) {
        rarityColor = '#6e2ec8';
    } else if (rarity >= 30) {
        rarityColor = '#9569bc';
    }

    return rarityColor;
};

export const getFPColor = (rarity) => {
    let rarityColor = '#ac90b5';

    if (rarity <= 338) {
        rarityColor = '#9569bc';
    } else if (rarity < 1140) {
        rarityColor = '#6e2ec8';
    } else {
        rarityColor = '#5406d1';
    }

    return rarityColor;
};

export const getMutantFPColor = (rarity) => {
    let rarityColor = '#ac90b5';

    if (rarity <= 2743) {
        rarityColor = '#9569bc';
    } else if (rarity < 4114) {
        rarityColor = '#6e2ec8';
    } else {
        rarityColor = '#5406d1';
    }

    return rarityColor;
};
