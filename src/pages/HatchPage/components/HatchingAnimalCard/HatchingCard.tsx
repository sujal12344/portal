import { Dispatch, FC, SetStateAction, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';

import { ANIMAL_PROPERTIES, ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';
import { ANIMAL_PREFIXES } from '$shared/enums';
import { AnimalType, type HatchingAnimalsParamsNew } from '$shared/types/animals';

import HatchedAnimalCard from '$/components/Cards/HatchedAnimalCard';
import HatchingAnimalCard from '$/components/Cards/HatchingAnimalCard';
import openSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import AnimalPreview from '$/pages/HatchAnimalPage/AnimalPreview';
import caninesService from '$/services/api/canines/instance';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';

import st from './HatchingCard.module.scss';
import { generatePath, useLocation } from 'react-router';
import ducksService from '$/services/api/ducks';
import eaglesService from '$/services/api/eagles';
import felinesService from '$/services/api/felines';
import mutantsService from '$/services/api/mutants';
import turtlesService from '$/services/api/turtles';
import { AllAnimalServices } from '$/types/animal';
import useLastBlock from '$/hooks/blockchain/useLastBlock';
import { ROUTES } from '$/constants';
import { capitalize } from '$shared/utils/string';

interface State {
    animalClaimedSwalOptions: null;
    progressElement: null;
    secondsRemaining: number;
}

interface Props {
    animal: HatchingAnimalsParamsNew;
    setClaimedNftsId: Dispatch<SetStateAction<string[]>>;
    onClaimAll?: () => void;
}

const HatchingCard: FC<Props> = ({ animal, setClaimedNftsId }) => {
    const { t } = useTranslation(['HatchPage', 'IncubatorComponent', 'translations'], { nsMode: 'fallback' });
    const authType = useSelector(authTypeSelector);
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const [state, setState] = useState<State>({
        animalClaimedSwalOptions: null,
        progressElement: null,
        secondsRemaining: 0,
    });
    const { pathname } = useLocation();
    const animalName = pathname.split('-')[1];
    const animalType = animalName.toUpperCase();
    const animalPrefix = Object.entries(ANIMAL_TYPE_BY_PREFIX).find(([_, value]) => value === animalType)?.[0];
    const { data: lastBlock, refetch } = useLastBlock();

    const animalServiceMap: { [key: string]: Exclude<AllAnimalServices, typeof mutantsService> } = {
        [AnimalType.DUCKS]: ducksService,
        [AnimalType.TURTLES]: turtlesService,
        [AnimalType.CANINES]: caninesService,
        [AnimalType.FELINES]: felinesService,
        [AnimalType.EAGLES]: eaglesService,
    };

    const animalService = animalServiceMap[animalType];
    const animalProps = ANIMAL_PROPERTIES[animalType];

    const animalTranslationKeyMap: Record<string, string> = {
        [AnimalType.DUCKS]: 'duck',
        [AnimalType.TURTLES]: 'turtle',
        [AnimalType.CANINES]: 'canine',
        [AnimalType.FELINES]: 'feline',
        [AnimalType.EAGLES]: 'eagle',
    };

    const animalTranslationKey = animalTranslationKeyMap[animalType] || animalType.toLowerCase();

    const capitalizedAnimalType = capitalize(t(`animals.${animalTranslationKey}`, { ns: 'translations' }));

    const claimTheAnimal = useEffectiveCallback(async () => {
        const { address, txId } = animal;

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.finishBreedAnimalsHatching,
                authType,
                txId,
                extraFee,
                animalPrefix as ANIMAL_PREFIXES,
            );
            openSwalWrapper(SwalType.ClaimLoader);
            await waitForTransaction();

            const animalData = await animalService.getOneAnimal(address, txId);

            const animalImage = animalService.getAnimalImageByData(animalData.assetId, animalData.name, [], []);

            if (animalData) {
                openSwalWrapper(SwalType.Simple, {
                    title: t(`hatching.success_message`, {
                        animalType: capitalizedAnimalType,
                    }),
                    html: (
                        <AnimalPreview
                            name={animalData.name}
                            assetId={animalData.assetId}
                            animalImg={animalImage}
                            color={animalProps.colors}
                        />
                    ),
                    confirmButtonText: t('check_nft') + ' ' + capitalizedAnimalType,
                    showDenyButton: true,
                    denyButtonText: t('close'),
                    className: 'swal-modal-footer-blue-center',
                })?.then((value) => {
                    switch (value?.isConfirmed) {
                        case true: {
                            const pathToRedirect = generatePath(ROUTES[animalType], {
                                nftId: animalData.assetId,
                                tab: 'main',
                            });
                            window.location.replace(pathToRedirect);
                            break;
                        }
                    }
                });
                setClaimedNftsId([animalData.assetId]);
            }
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    const TARGET_BLOCK = animal.finishHeight;
    const canBeClaimed = lastBlock && lastBlock.height >= TARGET_BLOCK;

    useEffect(() => {
        if (!lastBlock || !animal || canBeClaimed) return;

        const blocksRemaining = Math.max(TARGET_BLOCK - lastBlock.height, 0);
        let secondsCounter = blocksRemaining * 60;
        let refetchInterval = 120;

        const interval = setInterval(() => {
            secondsCounter--;
            refetchInterval--;

            setState((prev) => ({
                ...prev,
                secondsRemaining: Math.max(secondsCounter, 0),
            }));

            if (refetchInterval <= 0) {
                refetch();
                refetchInterval = 30;
            }

            if (secondsCounter <= 0) {
                if (!canBeClaimed) {
                    refetch();
                }
                clearInterval(interval);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [setClaimedNftsId, refetch, animal, lastBlock, canBeClaimed, TARGET_BLOCK]);

    if (!canBeClaimed) {
        return (
            <HatchingAnimalCard
                className={st.hatchedAnimal}
                imgClassName={st.hatchingContent}
                secondsRemaining={state.secondsRemaining}
                animalType={animalName}
            />
        );
    }

    return (
        <HatchedAnimalCard
            className={st.hatchedAnimal}
            imgClassName={st.hatchedAnimalImg}
            onClick={claimTheAnimal}
            animalClaimedSwalOptions={state.animalClaimedSwalOptions}
            animalType={animalName}
            animal={animal}
            setClaimedNftsIds={setClaimedNftsId}
        />
    );
};

export default HatchingCard;
