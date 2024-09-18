import { FC, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';

import type { AssetDetails, ILastBlockHeader, WithRarityParams } from '$shared/types';
import { AnimalType, HatchingAnimalsParams } from '$shared/types/animals';
import { singularize } from '$shared/utils';
import { ANIMAL_PREFIXES } from '$shared/enums';
import { CANINE_COLORS, FELINE_COLORS, MUTANT_COLORS, TURTLE_COLORS, DUCK_COLORS } from '$shared/constants';

import { authService } from '$/services/authentication';
import turtlesService from '$/services/api/turtles';
import transactionService from '$/services/api/transaction';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import OpenSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
// import ducksService from '$/services/api/ducks';
import caninesService from '$/services/api/canines';
import felinesService from '$/services/api/felines';
import HatchingAnimalCard from '$/components/Cards/HatchingAnimalCard';
import HatchedAnimalCard from '$/components/Cards/HatchedAnimalCard';
import AnimalPreview from '$/pages/HatchAnimalPage/AnimalPreview';
import ducksService from '$/services/api/ducks';
import mutantsService from '$/services/api/mutants';

import st from '../AnimalBreedingPage.module.scss';

interface State {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    turtleClaimedSwalOptions: any;
    progressElement: null;
    secondsRemaining: number;
}

interface Props {
    animal: HatchingAnimalsParams;
    updatePageData: () => void;
    lastBlock: ILastBlockHeader;
    animalType: string;
    refetch: () => void;
}

const HatchingBreedingAnimal: FC<Props> = ({ animal, updatePageData, lastBlock, animalType, refetch }) => {
    const { t } = useTranslation();
    const animalName = singularize(animalType).toUpperCase();
    const authType = useSelector(authTypeSelector);
    const intervalPointer = useRef<number>();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const [state, setState] = useState<State>({
        turtleClaimedSwalOptions: null,
        progressElement: null,
        secondsRemaining: 0,
    });

    const claimTheAnimal = useEffectiveCallback(async () => {
        const { address, txId } = animal;
        let authentication = authService.finishBreedAnimalsHatching;
        let handleAnimalType;
        let animalService;
        let animalData: AssetDetails & WithRarityParams;
        let animalImage = '';
        let color;
        switch (animalName) {
            case AnimalType.DUCKS:
                authentication = authService.finishDuckBreeding;
                animalService = ducksService;
                handleAnimalType = ANIMAL_PREFIXES.DUCK;
                color = DUCK_COLORS;
                break;
            case AnimalType.TURTLES:
                authentication = authService.finishBreedTurtleHatching;
                animalService = turtlesService;
                handleAnimalType = ANIMAL_PREFIXES.TURTLE;
                color = TURTLE_COLORS;
                break;
            case AnimalType.CANINES:
                animalService = caninesService;
                handleAnimalType = ANIMAL_PREFIXES.CANI;
                color = CANINE_COLORS;
                break;
            case AnimalType.FELINES:
                animalService = felinesService;
                handleAnimalType = ANIMAL_PREFIXES.FELI;
                color = FELINE_COLORS;
                break;
            case AnimalType.MUTANTS:
                authentication = authService.finishMutantHatching;
                animalService = mutantsService;
                handleAnimalType = ANIMAL_PREFIXES.MTNT;
                color = MUTANT_COLORS;
                break;
            default:
                animalService = null;
        }
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authentication,
                authType,
                txId,
                extraFee,
                handleAnimalType,
                true,
            );
            OpenSwalWrapper(SwalType.ClaimLoader);
            await waitForTransaction();

            animalData = await animalService.getOneBreedingAnimal(address, txId);
            animalImage = animalService.getAnimalImageByAssetId(animalData.assetId);

            updatePageData();
            showSuccessMessage(t, 'Bred successfully!');

            if (animalData) {
                OpenSwalWrapper(SwalType.Simple, {
                    title: t('breeding.hatching_success_message', {
                        animalType: singularize(t(`animals.${animalType}`)),
                    }),
                    content: (
                        <AnimalPreview
                            name={animalData.name}
                            assetId={animalData.assetId}
                            animalImg={animalImage}
                            color={color}
                            description={animalData.description}
                        />
                    ),
                });
            }
            refetch();
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    useEffect(() => {
        const getSecondsRemaining = () => {
            const currentTimestamp = Date.now();
            const timeDiff = Math.ceil((currentTimestamp - lastBlock.timestamp) / 1000);
            return (animal.finishHeight + 1 - lastBlock.height) * 60 - timeDiff;
        };

        intervalPointer.current = setInterval(
            () => {
                let secondsRemaining = getSecondsRemaining();
                secondsRemaining = secondsRemaining < 0 ? 0 : secondsRemaining;

                setState((oldState) => {
                    const secondsBecomeNull = oldState.secondsRemaining && !secondsRemaining;
                    if (secondsBecomeNull) {
                        updatePageData();
                    }

                    return {
                        ...oldState,
                        secondsRemaining,
                    };
                });
            },
            1000,
            true,
        );

        return () => clearInterval(intervalPointer.current);
    }, [lastBlock, animal, updatePageData]);

    const canBeClaimed = animal.finishHeight < lastBlock.height;

    if (!canBeClaimed) {
        return (
            <HatchingAnimalCard
                className={st.hatchedAnimal}
                imgClassName={st.hatchingContent}
                secondsRemaining={state.secondsRemaining}
                animalType={singularize(animalType)}
            />
        );
    }

    return (
        <HatchedAnimalCard
            className={st.hatchedAnimal}
            imgClassName={st.hatchedAnimalImg}
            onClick={claimTheAnimal}
            animalClaimedSwalOptions={state.turtleClaimedSwalOptions}
            animalType={singularize(animalType)}
            animal={animal}
            updatePageData={updatePageData}
        />
    );
};

export default HatchingBreedingAnimal;
