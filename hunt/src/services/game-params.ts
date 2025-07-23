import appConfigService from '../AppConfigService';
import duckCapacityStorage from '../contracts-storages/duck-capacity';
import wearableContractDataStorage from '../contracts-storages/wearable';
import { getTimeDiffInHours, log } from '../utils';

type DuckLike = {
    assetId: string;
    name: string;
    canBreed: boolean;
    createdAt?: number;
    huntPower?: number;
    issueTimestamp?: number;
};

class GameParamsServices {
    private static DUCK_GENERATIONS = ['G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O'];
    private static DUCK_GENERATIONS_NEW = ['G', 'H', 'I', 'K', 'L', 'M', 'N', 'J', 'O'];

    private getGenerationNumber(duck: DuckLike): number {
        const generationType = duck.name.split('-')[2].split('')[0];

        // TODO: Remove after tests
        const getIsDuckBonusesEnabled = appConfigService.getIsDuckBonusesEnabled();
        const generations = getIsDuckBonusesEnabled
            ? GameParamsServices.DUCK_GENERATIONS_NEW
            : GameParamsServices.DUCK_GENERATIONS;
        log('[SPICE_UPGRADE][getGenerationNumber]', duck.name, generationType, getIsDuckBonusesEnabled);
        return generations.indexOf(generationType) + 1; // G = 1, O = 9
    }

    private getReversedGenerationNumber(duck: DuckLike): number {
        const generationType = duck.name.split('-')[2].split('')[0];
        const getIsDuckBonusesEnabled = appConfigService.getIsDuckBonusesEnabled();
        const generations = getIsDuckBonusesEnabled
            ? GameParamsServices.DUCK_GENERATIONS_NEW
            : GameParamsServices.DUCK_GENERATIONS;
        return [...generations].reverse().indexOf(generationType); // G = 8, O = 0
    }

    private getDuckCanBreedCoefficient(duck) {
        return duck.canBreed ? 1 : 2;
    }

    private getDuckDegrationQuotient(generationNumber: number): number {
        const degradationQuotient = appConfigService.getDuckDegradationQuotient();
        console.log('Duck Degradation Quotient ', degradationQuotient, generationNumber);
        return (degradationQuotient / 10) * (10 - generationNumber - 1);
    }

    private getDuckDesiredSpice(duck: DuckLike): number {
        const huntPowerQuotient = appConfigService.getSpiceForHuntPowerQuotient();
        const canBreedCoefficient = this.getDuckCanBreedCoefficient(duck);
        const generationCoefficient = appConfigService.getDuckGenerationCoefficient();
        const getIsDuckBonusesEnabled = appConfigService.getIsDuckBonusesEnabled();
        const generationNumber = this.getGenerationNumber(duck);
        const degradationQuotient = this.getDuckDegrationQuotient(generationNumber);
        const timeDiff = getTimeDiffInHours(new Date(), new Date(duck.createdAt));

        // TODO: Remove after testing
        const oldK = 10 / (29 + Math.sqrt((degradationQuotient * timeDiff) / 60) - generationNumber);
        const oldResult = huntPowerQuotient * duck.huntPower ** oldK;

        const K =
            10 / (29 + Math.sqrt((degradationQuotient * timeDiff) / 60) - generationNumber * generationCoefficient);

        const spiceBonus = getIsDuckBonusesEnabled ? Math.max(1.5 / canBreedCoefficient, 1) : 1;

        const result = huntPowerQuotient * duck.huntPower ** K * spiceBonus;

        log('[SPICE_UPGRADE][getDuckDesiredSpice][spiceBonus]', spiceBonus);
        log(
            '[SPICE_UPGRADE][getDuckDesiredSpice][oldK]',
            oldK,
            degradationQuotient,
            generationNumber,
            huntPowerQuotient,
            canBreedCoefficient,
            getIsDuckBonusesEnabled,
            generationNumber,
            generationCoefficient,
            timeDiff,
            duck.createdAt,
            duck,
        );
        log('[SPICE_UPGRADE][getDuckDesiredSpice][K]', K);

        log('[SPICE_UPGRADE][getDuckDesiredSpice][before]', oldResult, duck.assetId);
        log('[SPICE_UPGRADE][getDuckDesiredSpice][now]', result, duck.assetId);

        return result;
    }

    private getDuckAdditionalSpice(duck: DuckLike, additionalCapacity: number, desiredSpice: number): number {
        const generationNumber = this.getGenerationNumber(duck);
        const timeDiff = getTimeDiffInHours(new Date(), new Date(duck.createdAt)) ?? 1;

        const k = (duck.huntPower * generationNumber * (timeDiff + 1)) / (5000 * timeDiff);

        const result = additionalCapacity * k;

        const average = desiredSpice / this.getDuckInitialTotalCapacity(duck);
        const newAdditionalSpice = average * additionalCapacity * (1 + additionalCapacity / 350);

        const getIsDuckBonusesEnabled = appConfigService.getIsDuckBonusesEnabled();

        log('[SPICE_UPGRADE][getDuckAdditionalSpice][before]', result, duck.assetId);
        log('[SPICE_UPGRADE][getDuckAdditionalSpice][now]', newAdditionalSpice, duck.assetId);
        return getIsDuckBonusesEnabled ? newAdditionalSpice : result;
    }

    getDuckTotalCapacity = async (duck: DuckLike): Promise<number> => {
        const additionalCapacity = await this.getDuckTotalRechargeCapacity(duck);
        const capacityFromFireSuit = await wearableContractDataStorage.getDuckAdditionalCapacityFromFireSuit(
            duck.assetId,
        );
        const { additionalCapacity: capacityFromPets = 0 } = await wearableContractDataStorage.getDuckABonusFromPets(
            duck.assetId,
        );

        return additionalCapacity + capacityFromFireSuit + capacityFromPets;
    };

    getDuckTotalRechargeCapacity = async (duck: DuckLike): Promise<number> => {
        const initialTotalCapacity = this.getDuckInitialTotalCapacity(duck);
        const additionalCapacity = duckCapacityStorage.getAdditionalCapacityByDuck(duck.assetId);
        return initialTotalCapacity + additionalCapacity;
    };

    getDuckInitialTotalCapacity = (duck: DuckLike): number => {
        const quotient = appConfigService.getDuckCapacityQuotient();
        const capacityBonus = appConfigService.getDuckCapacityBonus();
        const generationNumber = this.getReversedGenerationNumber(duck);
        const canBreedCoefficient = this.getDuckCanBreedCoefficient(duck);

        const result =
            Math.ceil((duck.huntPower * quotient) / (1 + generationNumber) / canBreedCoefficient) + capacityBonus;

        return result;
    };

    getDuckDailyLimit = async (duck: DuckLike): Promise<number> => {
        const quotient = appConfigService.getDuckDailyLimitQuotient();
        const totalCapacity = this.getDuckInitialTotalCapacity(duck);
        const generationNumber = this.getReversedGenerationNumber(duck);
        const { additionalLimit = 0 } = await wearableContractDataStorage.getDuckABonusFromPets(duck.assetId);

        const duration = 21 - generationNumber;

        return Math.ceil((totalCapacity * quotient) / duration) + additionalLimit;
    };

    getDuckFinalDesiredSpice = async (duck: DuckLike): Promise<number> => {
        const desiredSpice = this.getDuckDesiredSpice(duck);
        let additionalCapacity = duckCapacityStorage.getAdditionalCapacityByDuck(duck.assetId) ?? 0;
        const capacityFromFireSuit =
            (await wearableContractDataStorage.getDuckAdditionalCapacityFromFireSuit(duck.assetId)) ?? 0;
        const { additionalCapacity: capacityFromPets = 0 } = await wearableContractDataStorage.getDuckABonusFromPets(
            duck.assetId,
        );

        additionalCapacity = additionalCapacity + capacityFromFireSuit + capacityFromPets;
        log('[CALCULATE_REWARD][desiredSpice]', duck.assetId, desiredSpice);
        log('[CALCULATE_REWARD][additionalCapacity]', duck.assetId, additionalCapacity);

        return desiredSpice + this.getDuckAdditionalSpice(duck, additionalCapacity, desiredSpice);
    };
}

const gameParamsServices = new GameParamsServices();

export default gameParamsServices;
