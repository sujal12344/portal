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

    private getDuckDesiredSpice(duck: DuckLike): number {
        const degradationQuotient = appConfigService.getDuckDegradationQuotient();
        const huntPowerQuotient = appConfigService.getSpiceForHuntPowerQuotient();
        const generationNumber = this.getGenerationNumber(duck);
        const timeDiff = getTimeDiffInHours(new Date(), new Date(duck.issueTimestamp));

        const K = 10 / (29 + Math.sqrt((degradationQuotient * timeDiff) / 60) - generationNumber);

        return huntPowerQuotient * duck.huntPower ** K;
    }

    private getDuckAdditionalSpice(duck: DuckLike, additionalCapacity: number) {
        const generationNumber = this.getGenerationNumber(duck);
        const timeDiff = getTimeDiffInHours(new Date(), new Date(duck.issueTimestamp));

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
        const generationNumber = this.getReversedGenerationNumber(duck);
        const canBreedCoefficient = duck.canBreed ? 1 : 2;

        return Math.ceil((duck.huntPower * quotient) / (1 + generationNumber) / canBreedCoefficient);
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

        return desiredSpice + this.getDuckAdditionalSpice(duck, additionalCapacity);
    };
}

const gameParamsServices = new GameParamsServices();

export default gameParamsServices;
