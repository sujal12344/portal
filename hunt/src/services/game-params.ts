import appConfigService from '../AppConfigService';
import duckCapacityStorage from '../contracts-storages/duck-capacity';
import wearableContractDataStorage from '../contracts-storages/wearable';
import { getTimeDiffInHours, log } from '../utils';

type DuckLike = {
    assetId: string;
    name: string;
    canBreed: boolean;
    issueTimestamp: number;
    huntPower?: number;
};

class GameParamsServices {
    private static DUCK_GENERATIONS = ['G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O'];

    private getGenerationNumber(duck: DuckLike): number {
        const generationType = duck.name.split('-')[2].split('')[0];
        return GameParamsServices.DUCK_GENERATIONS.indexOf(generationType) + 1; // G = 1, O = 9
    }

    private getReversedGenerationNumber(duck: DuckLike): number {
        const generationType = duck.name.split('-')[2].split('')[0];
        return [...GameParamsServices.DUCK_GENERATIONS].reverse().indexOf(generationType); // G = 8, O = 0
    }

    private getDuckCanBreedCoefficient(duck) {
        return duck.canBreed ? 1 : 2;
    }

    private getDuckDesiredSpice(duck: DuckLike): number {
        const degradationQuotient = appConfigService.getDuckDegradationQuotient();
        const huntPowerQuotient = appConfigService.getSpiceForHuntPowerQuotient();
        const generationCoefficient = appConfigService.getDuckGenerationCoefficient();
        const getIsDuckBonusesEnabled = appConfigService.getIsDuckBonusesEnabled();
        const generationNumber = this.getGenerationNumber(duck);
        const timeDiff = getTimeDiffInHours(new Date(), new Date(duck.issueTimestamp));

        // TODO: Remove after testing
        const oldK = 10 / (29 + Math.sqrt((degradationQuotient * timeDiff) / 60) - generationNumber);
        const oldResult = huntPowerQuotient * duck.huntPower ** oldK;

        const K =
            10 / (29 + Math.sqrt((degradationQuotient * timeDiff) / 60) - generationNumber * generationCoefficient);

        const spiceBonus = getIsDuckBonusesEnabled ? 1.5 / huntPowerQuotient : 1;

        const result = huntPowerQuotient * duck.huntPower ** K * spiceBonus;

        log('[SPICE_UPGRADE][getDuckDesiredSpice][before]', oldResult, duck.assetId);
        log('[SPICE_UPGRADE][getDuckDesiredSpice][now]', result, duck.assetId);

        return result;
    }

    private getDuckAdditionalSpice(duck: DuckLike, additionalCapacity: number) {
        const generationNumber = this.getGenerationNumber(duck);
        const timeDiff = getTimeDiffInHours(new Date(), new Date(duck.issueTimestamp)) ?? 1;

        const k = (duck.huntPower * generationNumber * (timeDiff + 1)) / (5000 * timeDiff);

        if (Number.isNaN(additionalCapacity * k)) {
            log('[ERROR][AMOUNT_IS_NaN][k]', k);
            log('[ERROR][AMOUNT_IS_NaN][additionalCapacity]', additionalCapacity);
            log('[ERROR][AMOUNT_IS_NaN][generationNumber]', generationNumber);
            log('[ERROR][AMOUNT_IS_NaN][duck]', duck);
            log('[ERROR][AMOUNT_IS_NaN][timeDiff]', timeDiff);
            return 0;
        }

        return additionalCapacity * k;
    }

    getDuckTotalCapacity = async (duck: DuckLike): Promise<number> => {
        const initialTotalCapacity = this.getDuckInitialTotalCapacity(duck);
        const additionalCapacity = duckCapacityStorage.getAdditionalCapacityByDuck(duck.assetId);
        const capacityFromFireSuit = await wearableContractDataStorage.getDuckAdditionalCapacityFromFireSuit(
            duck.assetId,
        );

        return additionalCapacity + initialTotalCapacity + capacityFromFireSuit;
    };

    getDuckInitialTotalCapacity = (duck: DuckLike): number => {
        const quotient = appConfigService.getDuckCapacityQuotient();
        const capacityBonus = appConfigService.getDuckCapacityBonus();
        const generationNumber = this.getReversedGenerationNumber(duck);
        const canBreedCoefficient = this.getDuckCanBreedCoefficient(duck);

        const result =
            Math.ceil((duck.huntPower * quotient) / (1 + generationNumber) / canBreedCoefficient) + capacityBonus;

        // TODO: Remove this after tests
        const oldCanBreedCoefficient = duck.canBreed ? 1 : 2;
        const oldResult = Math.ceil((duck.huntPower * quotient) / (1 + generationNumber) / oldCanBreedCoefficient);
        log('[SPICE_UPGRADE][getDuckInitialTotalCapacity][before]', oldResult, duck.assetId);
        log('[SPICE_UPGRADE][getDuckInitialTotalCapacity][now]', result, duck.assetId);
        return result;
    };

    getDuckDailyLimit = (duck: DuckLike): number => {
        const quotient = appConfigService.getDuckDailyLimitQuotient();
        const totalCapacity = this.getDuckInitialTotalCapacity(duck);
        const generationNumber = this.getReversedGenerationNumber(duck);
        const duration = 21 - generationNumber;

        return Math.ceil((totalCapacity * quotient) / duration);
    };

    getDuckFinalDesiredSpice = async (duck: DuckLike): Promise<number> => {
        const desiredSpice = this.getDuckDesiredSpice(duck);
        let additionalCapacity = duckCapacityStorage.getAdditionalCapacityByDuck(duck.assetId) ?? 0;
        const capacityFromFireSuit =
            (await wearableContractDataStorage.getDuckAdditionalCapacityFromFireSuit(duck.assetId)) ?? 0;
        additionalCapacity = additionalCapacity + capacityFromFireSuit;
        log('[CALCULATE_REWARD][desiredSpice]', duck.assetId, desiredSpice);
        log('[CALCULATE_REWARD][additionalCapacity]', duck.assetId, additionalCapacity);

        const average = desiredSpice / this.getDuckInitialTotalCapacity(duck);
        const duckAdditionalSpice = this.getDuckAdditionalSpice(duck, additionalCapacity);
        const newDesiredSpice = average * duckAdditionalSpice * (1 + duckAdditionalSpice / 350);
        const getIsDuckBonusesEnabled = appConfigService.getIsDuckBonusesEnabled();

        const result = getIsDuckBonusesEnabled ? newDesiredSpice : desiredSpice + duckAdditionalSpice;

        // TODO: Remove after testing
        const oldResult = desiredSpice + this.getDuckAdditionalSpice(duck, additionalCapacity);
        log('[SPICE_UPGRADE][getDuckFinalDesiredSpice][before]', oldResult, duck.assetId);
        log('[SPICE_UPGRADE][getDuckFinalDesiredSpice][now]', result, duck.assetId);
        return result;
    };
}

const gameParamsServices = new GameParamsServices();

export default gameParamsServices;
