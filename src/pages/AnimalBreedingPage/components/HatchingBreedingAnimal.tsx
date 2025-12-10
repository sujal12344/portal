import { Dispatch, FC, SetStateAction, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';

import {
    CANINE_COLORS,
    DUCK_COLORS,
    EAGLE_COLORS,
    FELINE_COLORS,
    MUTANT_COLORS,
    TURTLE_COLORS,
} from '$shared/constants';
import { ANIMAL_PREFIXES } from '$shared/enums';
import type { AssetDetails, NftName, WithRarityParams } from '$shared/types';
import { AnimalType, HatchingAnimalsParamsNew } from '$shared/types/animals';
import { capitalize, singularize } from '$shared/utils';

import openSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import turtlesService from '$/services/api/turtles';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
// import ducksService from '$/services/api/ducks';
import HatchedAnimalCard from '$/components/Cards/HatchedAnimalCard';
import HatchingAnimalCard from '$/components/Cards/HatchingAnimalCard';
import AnimalPreview from '$/pages/HatchAnimalPage/AnimalPreview';
import caninesService from '$/services/api/canines';
import ducksService from '$/services/api/ducks';
import felinesService from '$/services/api/felines';
import mutantsService from '$/services/api/mutants';
import artefactService from '$/services/api/artefact';
import helperService from '$/services/api/helper';

import st from '../AnimalBreedingPage.module.scss';
import eaglesService from '$/services/api/eagles';
import useLastBlock from '$/hooks/blockchain/useLastBlock';
import { ROUTES } from '$/constants';
import { generatePath } from 'react-router';
import { getAddress } from '$shared/domain/constants';

interface State {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    turtleClaimedSwalOptions: any;
    progressElement: null;
    secondsRemaining: number;
}

interface Props {
    animal: HatchingAnimalsParamsNew;
    animalType: string;
    setClaimedNftsId: Dispatch<SetStateAction<string[]>>;
}

const HatchingBreedingAnimal: FC<Props> = ({ animal, animalType, setClaimedNftsId }) => {
    const { t } = useTranslation(['AnimalBreedingPage', 'translations', 'ArtefactsTypes'], { nsMode: 'fallback' });
    const animalName = singularize(animalType).toUpperCase();
    const authType = useSelector(authTypeSelector);
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { data: lastBlock, refetch } = useLastBlock({
        enabled: !!animal,
    });
    const [state, setState] = useState<State>({
        turtleClaimedSwalOptions: null,
        progressElement: null,
        secondsRemaining: 0,
    });

    const capitalizedAnimalType = capitalize(
        singularize(t(`animals.${animalName.toLowerCase()}`, { ns: 'translations' })),
    );

    const claimTheAnimal = useEffectiveCallback(async () => {
        const { address, txId } = animal;
        let authentication = authService.finishBreedAnimalsHatching;
        let handleAnimalType;
        let animalService;
        let animalData: AssetDetails & WithRarityParams;
        let animalImage = '';
        let color;
        let breederDappAddress = '';
        switch (animalName) {
            case AnimalType.DUCKS:
                authentication = authService.finishDuckBreeding;
                animalService = ducksService;
                handleAnimalType = ANIMAL_PREFIXES.DUCK;
                color = DUCK_COLORS;
                breederDappAddress = getAddress('DUCK_BREEDER_DAPP');
                break;
            case AnimalType.TURTLES:
                authentication = authService.finishBreedTurtleHatching;
                animalService = turtlesService;
                handleAnimalType = ANIMAL_PREFIXES.TURTLE;
                color = TURTLE_COLORS;
                breederDappAddress = getAddress('TURTLES_BREEDER_DAPP');
                break;
            case AnimalType.CANINES:
                animalService = caninesService;
                handleAnimalType = ANIMAL_PREFIXES.CANI;
                color = CANINE_COLORS;
                breederDappAddress = getAddress('CANINES_BREEDER_DAPP');
                break;
            case AnimalType.FELINES:
                animalService = felinesService;
                handleAnimalType = ANIMAL_PREFIXES.FELI;
                color = FELINE_COLORS;
                breederDappAddress = getAddress('FELINES_BREEDER_DAPP');
                break;
            case AnimalType.EAGLES:
                animalService = eaglesService;
                handleAnimalType = ANIMAL_PREFIXES.EAGL;
                color = EAGLE_COLORS;
                breederDappAddress = getAddress('EAGLES_BREEDER_DAPP');
                break;
            case AnimalType.MUTANTS:
                authentication = authService.finishMutantHatching;
                animalService = mutantsService;
                handleAnimalType = ANIMAL_PREFIXES.MTNT;
                color = MUTANT_COLORS;
                breederDappAddress = getAddress('MUTANTS_BREEDER_DAPP');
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
            openSwalWrapper(SwalType.ClaimLoader);
            const { fetchDetails } = await waitForTransaction();
            setClaimedNftsId([txId]);
            animalData = await animalService.getOneBreedingAnimal(address, txId);
            animalImage = animalService.getAnimalImageByAssetId(animalData.assetId);
            showSuccessMessage(t, 'breeding_success_message');
            let diedParents: (NftName | null)[] = [];
            let bonusItemName: string | undefined = undefined;
            let bonusItemImg: string | undefined = undefined;

            if (breederDappAddress) {
                try {
                    const bonusItemKey = `address_${address}_initTx_${txId}_bonusItem`;
                    const [bonusItemData] = await helperService.fetchContractDataByKeys(
                        breederDappAddress,
                        [bonusItemKey],
                        { avoidCache: true },
                    );

                    if (bonusItemData?.value) {
                        const rawBonusValue = String(bonusItemData.value);
                        let artefactCode = rawBonusValue;

                        if (!artefactCode.startsWith('ART-')) {
                            try {
                                const bonusDetails = await artefactService.fetchOneArtefactDetails(rawBonusValue);
                                if (bonusDetails?.name) {
                                    artefactCode = bonusDetails.name;
                                }
                            } catch (fetchErr) {
                                console.error(
                                    '[Breeding] Error resolving bonus item asset to artefact code:',
                                    fetchErr,
                                );
                            }
                        }

                        const artefactKey = `${artefactCode.replace(/-/g, '_').toLowerCase()}.title`;
                        const translatedName = t(artefactKey, {
                            ns: 'ArtefactsTypes',
                            defaultValue: artefactCode,
                        });

                        bonusItemName = translatedName || artefactCode;
                        bonusItemImg = artefactService.getItemImage(artefactCode);
                    }
                } catch (err) {
                    console.error('[Breeding] Error fetching bonus item:', err);
                }
            }

            if (animalName === AnimalType.MUTANTS) {
                const tr = await fetchDetails();
                diedParents =
                    tr?.assetUpdates
                        .filter(({ after }) =>
                            (tr?.balanceUpdates.filter(({ after }) => after === 0) ?? [])
                                .map((au) => au.assetId)
                                .includes(after?.assetId ?? ''),
                        )
                        ?.map(({ after }) => after?.name ?? null) ?? [];
                animalData.description = animalData.description.replace(/(?<=MTNT-[A-Z]{16})(.*?)(?=$)/gm, '');
            }

            if (animalData) {
                openSwalWrapper(SwalType.Simple, {
                    title: t('hatching_success_message', {
                        animalType: capitalizedAnimalType,
                    }),
                    html: (
                        <AnimalPreview
                            name={animalData.name}
                            assetId={animalData.assetId}
                            animalImg={animalImage}
                            color={color}
                            description={animalData.description}
                            diedParents={diedParents}
                            bonusItemName={bonusItemName}
                            bonusItemImg={bonusItemImg}
                        />
                    ),
                    confirmButtonText: t('check_nft') + ' ' + capitalizedAnimalType,
                    showDenyButton: true,
                    denyButtonText: t('close'),
                    className: 'swal-modal-footer-blue-center',
                })?.then((value) => {
                    switch (value?.isConfirmed) {
                        case true: {
                            const pathToRedirect = generatePath(ROUTES[animalName], {
                                nftId: animalData.assetId,
                                tab: 'main',
                            });
                            window.location.replace(pathToRedirect);
                            break;
                        }
                    }
                });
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
            setClaimedNftsIds={setClaimedNftsId}
        />
    );
};

export default HatchingBreedingAnimal;
