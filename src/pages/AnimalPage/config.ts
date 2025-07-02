import { AllAnimalProps, AnimalType, IAnimalsParamsFromGenotype } from '$shared/types/animals';

import { getFPColor, getRarityColor } from '$/components/old-pages/Portfolio/misc';
import { TTagsAnimalData } from '$/types/ui/tags';
import { hasEstimatedFarmingPower, hasFarmingPower } from '$/components/Cards/Animal/typeGuards';
import { ITurtleDetailsLocked } from '$shared/types/turtles';
import { atom } from 'recoil';
import { OracleData } from '$shared/services/oracle';

export const TRANSACTION_FEE = 0.0075;

export const getTagsParams = ({
    data,
    parameters,
}: {
    data: AllAnimalProps;
    parameters: IAnimalsParamsFromGenotype;
}): TTagsAnimalData => {
    const { assetId, issueNumber, canBreed, name } = data;
    const { bgColor, generationName, generationNumber } = parameters;
    const rarity = 'rarity' in data ? data.rarity : undefined;
    let farmingPower = 0;

    if (hasFarmingPower(data)) {
        farmingPower = data.farmingPower;
    } else if (hasEstimatedFarmingPower(data.farmingParams)) {
        farmingPower = data.farmingParams?.estimatedFarmingPower;
    } else {
        farmingPower = (data as ITurtleDetailsLocked).basePower;
    }

    return {
        assetId,
        bgColor,
        canBreed,
        animalNumber: issueNumber,
        generationName,
        generationNumber,
        name,
        farmingPower,
        farmingColor: getFPColor(farmingPower),
        stakedBefore: !!data.basePower,
        rarity,
        rarityColor: getRarityColor(rarity),
    };
};

export const animalPageRefetchAtom = atom<number | undefined>({
    key: 'animal-page.refetch-animal-data',
    default: undefined,
});

export const findFarmingFeeKey = (animalType: AnimalType): keyof OracleData => {
    const animalName = animalType.toLowerCase() as keyof OracleData;
    if (animalType === AnimalType.MUTANTS) {
        return 'mutariumFee';
    }
    const feeKey = animalType === AnimalType.TURTLES ? `${animalName}BeachFee` : `${animalName}PerchFee`;
    return feeKey as keyof OracleData;
};

export const findRebirthFeeKey = (animalType: AnimalType, newAsset?: 2 | 3): keyof OracleData => {
    if (animalType === AnimalType.TURTLES) {
        if (!newAsset) return 'turtleWavesRebirthPrice';

        return newAsset === 2 ? 'turtleSpiceRebirthPrice' : 'turtleEggRebirthPrice';
    }

    if (animalType === AnimalType.CANINES) {
        return 'canineWavesRebirthPrice';
    }

    if (animalType === AnimalType.FELINES) {
        return 'felinePeteRebirthPrice';
    }

    if (animalType === AnimalType.EAGLES) {
        return 'eagleRebirthPrice';
    }

    throw new Error(`Unsupported animal type: ${animalType}`);
};

export const selectFarmingButtonText = (discountedPrice, spentCoupons) => {
    let buttonTranslation = '';
    if (discountedPrice <= 0 && spentCoupons > 0) {
        buttonTranslation = 'button_text_vegg';
    } else if (spentCoupons <= 0 && discountedPrice > 0) {
        buttonTranslation = 'button_text_full_price';
    } else {
        buttonTranslation = 'button_text_discount';
    }
    return buttonTranslation;
};

type priceProps = { discountedPrice; spentCoupons };

export const selectRebirthButtonText = (animalType: AnimalType, thirdPrice?: priceProps) => {
    let buttonTranslation = 'single_asset.btn_text';

    if (animalType === AnimalType.TURTLES && thirdPrice) {
        if (thirdPrice.discountedPrice === 0 && thirdPrice.spentCoupons > 0) {
            buttonTranslation = 'turtle.btn_free_text';
        } else if (thirdPrice.spentCoupons === 0 && thirdPrice.discountedPrice > 0) {
            buttonTranslation = 'turtle.btn_text';
        } else if (thirdPrice.discountedPrice > 0 && thirdPrice.spentCoupons > 0) {
            buttonTranslation = 'turtle.btn_discount_text';
        }
    }

    return buttonTranslation;
};
