/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ANIMAL_PREFIXES } from '$shared/enums';
import { AnimalType } from '$shared/types/animals';

import { activeBreedingListQueryKey } from '$/hooks/baby-ducks/useActiveBreedingList';
import { babyDuckQueryKey } from '$/hooks/baby-ducks/useBabyDuckDetails';
import bredDucklingService from '$/services/api/bred-duckling';
import breedingService from '$/services/api/breeding';
import caninesService from '$/services/api/canines';
import caninesBreedingService from '$/services/api/canines-breeding';
import ducksService from '$/services/api/ducks';
import felineBreedingService from '$/services/api/feline-breeding';
import felinesService from '$/services/api/felines';
import mutantsService from '$/services/api/mutants';
import mutantsBreedingService from '$/services/api/mutants-breeding';
import transactionService from '$/services/api/transaction';
import turtlesService from '$/services/api/turtles';
import turtlesBreedingService from '$/services/api/turtles-breeding';
import { authService } from '$/services/authentication';
import { showErrorMessage } from '$/services/utils';

import { dappStaticQueryKey } from './dapp/useDappStatic';
import { ducksForBreedingQueryKey } from './duck/useDucksForBreeding';
import useOracleStaticValue from './oracle/useOracleStaticValue';
import useAuth from './useAuth';
import useEffectiveCallback from './useEffectiveCallback';
import useInvalidateQueryCache from './useInvalidateQueryCache';
import { IArtefactV2 } from '$shared/types/items';
import eaglesBreedingService from '$/services/api/eagles-breeding/instance';
import eaglesService from '$/services/api/eagles';
import bullsBreedingService from '$/services/api/bulls-breeding/instance';
import bullsService from '$/services/api/bulls';

type Props = {
    turnAnimalIntoAnimalFreeGene: () => Promise<
        | {
              animalData: any;
              animalImage: any;
          }
        | undefined
    >;
    isLoading: boolean;
};

const useFreeGene = (
    item: IArtefactV2 | undefined,
    txId: string | undefined,
    animalType: AnimalType,
    animalHatchedId?: string,
): Props => {
    const [isLoading, setIsLoading] = useState(false);
    const { authType, userAddress } = useAuth();
    const { t } = useTranslation();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const invalidateQueryCache = useInvalidateQueryCache(
        ducksForBreedingQueryKey(userAddress),
        activeBreedingListQueryKey(userAddress),
        animalHatchedId ? babyDuckQueryKey(animalHatchedId as string) : null,
        dappStaticQueryKey(bredDucklingService, 'globalIssuedTimestamp'),
    );

    const turnAnimalIntoAnimalFreeGene = useEffectiveCallback(async () => {
        if (!txId || !item) {
            return;
        }
        setIsLoading(true);
        let animalPrefix;
        let animalBreedingService;
        let animalService;
        switch (true) {
            case animalType === AnimalType.DUCKS:
                animalPrefix = ANIMAL_PREFIXES.DUCK;
                animalBreedingService = breedingService;
                animalService = ducksService;
                break;
            case animalType === AnimalType.TURTLES:
                animalPrefix = ANIMAL_PREFIXES.TURTLE;
                animalBreedingService = turtlesBreedingService;
                animalService = turtlesService;
                break;
            case animalType === AnimalType.CANINES:
                animalPrefix = ANIMAL_PREFIXES.CANI;
                animalBreedingService = caninesBreedingService;
                animalService = caninesService;
                break;
            case animalType === AnimalType.FELINES:
                animalPrefix = ANIMAL_PREFIXES.FELI;
                animalBreedingService = felineBreedingService;
                animalService = felinesService;
                break;
            case animalType === AnimalType.MUTANTS:
                animalPrefix = ANIMAL_PREFIXES.MTNT;
                animalBreedingService = mutantsBreedingService;
                animalService = mutantsService;
                break;
            case animalType === AnimalType.EAGLES:
                animalPrefix = ANIMAL_PREFIXES.EAGL;
                animalBreedingService = eaglesBreedingService;
                animalService = eaglesService;
                break;
            case animalType === AnimalType.BULLS:
                animalPrefix = ANIMAL_PREFIXES.BULL;
                animalBreedingService = bullsBreedingService;
                animalService = bullsService;
                break;
        }
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.applyFreeGeneArtefact,
                authType,
                txId,
                item.assetId,
                extraFee,
                animalPrefix,
                animalHatchedId,
            );
            await waitForTransaction();
            if (animalType === AnimalType.DUCKS) {
                await invalidateQueryCache();
            }
            const animalData = await animalBreedingService.getBreededAnimal(userAddress, txId);
            const animalImage =
                animalType === AnimalType.DUCKS
                    ? animalService.getAnimalImageByAssetId(animalData.assetId)
                    : animalService.getAnimalImageByAssetId(animalData.assetId);

            return { animalData, animalImage };
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        } finally {
            setIsLoading(false);
        }
    });
    return { turnAnimalIntoAnimalFreeGene, isLoading };
};

export default useFreeGene;
