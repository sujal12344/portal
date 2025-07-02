import { Trans, useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Alert, Modal, ModalBody, ModalHeader } from 'reactstrap';
import { useRecoilState } from 'recoil';

import { ANIMAL_TYPE_BY_PREFIX, INCOMPATIBLE_ITEMS_NON_DUCKS_GROUP, WEARABLE_ITEM_GROUP } from '$shared/constants';
import { IArtefactV2 } from '$shared/types';
import { IDuckDetailsLocked, IDuckDetailsV2 } from '$shared/types/ducks';

import { CardsContainer } from '$/components/Cards';
import Animal from '$/components/Cards/Animal';
import DuckV2 from '$/components/Cards/DuckV2';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import { DUCK_LIST_MODAL_TYPE } from '../../constants';
import usePageData from '../../hooks/usePageData';
import { duckListModalTypeAtom } from '../../state/modals';
import st from '../artefacts.module.css';
import { AllAnimalProps, AnimalType, IAnimalDetailsLocked } from '$shared/types/animals';
import Spinner from '$/components/common/Spinner';
import { useEffect, useState } from 'react';
import Button from '$/components/common/Button';
import useUserPageNfts from '$/pages/PortfolioPage/hooks/useUserPageNfts';
import { ANIMAL_PREFIXES } from '$shared/enums';
import useCalculateFPAfterPotion from '$/pages/PortfolioPage/hooks/useCalculateFPAfterPotion';

const AnimalCard = ({
    animal,
    artefact,
    setClaimedNftsId,
    children,
}: {
    animal: AllAnimalProps;
    artefact: IArtefactV2;
    setClaimedNftsId;
    children;
}): JSX.Element => {
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { data: potionFee } = useOracleStaticValue('potionFee');

    const { userAddress, authType } = useAuth();
    const [currentModelType, setCurrentModelType] = useRecoilState(duckListModalTypeAtom);
    const navigate = useNavigate();
    const { t } = useTranslation(['PortfolioPage', 'translations'], { nsMode: 'fallback' });

    const animalType = ANIMAL_TYPE_BY_PREFIX[animal.type];

    const selectItem = useEffectiveCallback(async (animal: AllAnimalProps) => {
        try {
            if (!artefact) return;

            if (currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_DRESS) {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.wearItemToDuck,
                    authType,
                    animal.assetId,
                    artefact.assetId,
                    extraFee,
                );
                await waitForTransaction();
                showSuccessMessage(t, 'animal_dressed', {
                    animalName: t(`animals.${animalType.toLowerCase()}`),
                });
            } else if (currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_COPY) {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    animalType === AnimalType.DUCKS ? authService.copyDuck : authService.copyNFT,
                    authType,
                    animal.assetId,
                    artefact.assetId,
                    extraFee,
                    animal.type as ANIMAL_PREFIXES,
                );
                await waitForTransaction();
                showSuccessMessage(t, 'animal_cloned', {
                    animalName: t(`animals.${animalType.toLowerCase()}`),
                });
            } else if (
                currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_POTION &&
                artefact.name === 'ART-POTION'
            ) {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.usePotion,
                    authType,
                    animal.assetId,
                    '',
                    artefact.assetId,
                    potionFee,
                );
                await waitForTransaction();
                showSuccessMessage(t, 'duck_potion');
            }

            setClaimedNftsId(`${artefact.assetId}-${animal.assetId}`);
            setCurrentModelType(DUCK_LIST_MODAL_TYPE.NONE);
            navigate(`/portfolio/${userAddress}/items`);
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(message, e));
        }
    });

    return animalType === AnimalType.DUCKS ? (
        <DuckV2
            buttonText="Select"
            params={animal as IDuckDetailsLocked}
            onClick={selectItem}
            isAuth
            withoutLink
            withoutAuth
            withoutExtra
            key={animal.assetId}
            children={children}
        />
    ) : (
        <Animal
            params={animal as IAnimalDetailsLocked}
            isAuth
            withoutLink
            withoutAuth
            key={animal.assetId}
            animalType={animalType as AnimalType}
            onClick={selectItem}
        />
    );
};

const filterNfts = (availableAnimals, artefactType, forbiddenCombinationHeadTypes) => {
    return availableAnimals.filter(
        (animal) =>
            animal.connections?.every(
                (con) =>
                    artefactType &&
                    artefactType !== con.type &&
                    !(
                        forbiddenCombinationHeadTypes.includes(con.type) &&
                        forbiddenCombinationHeadTypes.includes(artefactType[1])
                    ),
            ) && !animal.name.endsWith('-JU'),
    );
};

const SelectAnimalModal = (): JSX.Element => {
    const { t } = useTranslation(['PortfolioPage', 'translations'], { nsMode: 'fallback' });
    const { userAddress } = useAuth();
    const [claimedNftsId, setClaimedNftsId] = useState(undefined);
    const { data = [], isLoading } = useUserPageNfts('ALL-CLASSES', userAddress, { claimedNftsId });
    const freeAnimals = (data as AllAnimalProps[]).filter((animal) => animal.locks.length === 0);
    const { artefact } = usePageData();
    const [currentModelType, setCurrentModelType] = useRecoilState(duckListModalTypeAtom);
    const lowerCaseType = artefact?.name?.replaceAll('-', '_').toLowerCase();
    const [selectedAnimal, setSelectedAnimal] = useState(AnimalType.DUCKS);
    const [allowedAnimals, setAllowedAnimals] = useState<AnimalType[] | null>(null);
    const animalButtons = Object.values(AnimalType);
    const isDuckOnly = Object.keys(INCOMPATIBLE_ITEMS_NON_DUCKS_GROUP).includes(artefact?.name ?? '');
    const { data: potionData } = useCalculateFPAfterPotion(freeAnimals as IDuckDetailsV2[], {
        isEnabled: currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_POTION,
    });

    const isOpen = Object.values(DUCK_LIST_MODAL_TYPE).some((modal) => modal === currentModelType);
    const onCloseModal = () => setCurrentModelType(DUCK_LIST_MODAL_TYPE.NONE);

    let animals = freeAnimals;
    const forbiddenCombinationHeadTypes = ['HEAD', 'HELMET', 'MASK'];
    switch (currentModelType) {
        case DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_DRESS: {
            const artefactType = WEARABLE_ITEM_GROUP[artefact?.name ?? ''];
            animals = filterNfts(freeAnimals, artefactType, forbiddenCombinationHeadTypes);

            if (isDuckOnly) {
                animals.filter((animal) => animal.type === AnimalType.DUCKS);
            }
            break;
        }
        case DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_COPY:
            animals = freeAnimals.filter((animal) => {
                const [animalType, , suffix] = animal.name.split('-');
                if (animalType === ANIMAL_PREFIXES.DUCK) {
                    return suffix !== 'JU' && !suffix.startsWith('G');
                }
                return suffix !== 'JU' && !suffix.startsWith('G') && !suffix.startsWith('O');
            });
            break;
        case DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_POTION:
            animals = potionData || freeAnimals.filter((duck) => duck.farmingParams?.stakedBefore);
            break;
    }

    useEffect(() => {
        if (currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_COPY) {
            setAllowedAnimals([AnimalType.DUCKS, AnimalType.EAGLES, AnimalType.FELINES]);
        } else if (currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_POTION) {
            setAllowedAnimals([AnimalType.DUCKS]);
        }
    }, [currentModelType]);

    return (
        <Modal isOpen={isOpen} size="xl" toggle={onCloseModal}>
            <ModalHeader toggle={onCloseModal}>
                <Trans ns="ArtefactsTypes" i18nKey={`${lowerCaseType}.title`} />
            </ModalHeader>

            <ModalBody>
                <div className={st['selectDuckModal-textContainer']}>
                    <span>
                        <Trans ns="ArtefactsTypes" i18nKey={`${lowerCaseType}.description`} />
                    </span>
                    <span className={st.chooseDuckText}>
                        <Trans i18nKey="common.choose_arkimal" />
                    </span>
                </div>
                <div className={st.animalTypes}>
                    {animalButtons.map((item) => {
                        const isButtonDisabled =
                            isDuckOnly || (allowedAnimals !== null && !allowedAnimals.includes(item));

                        return (
                            <Button
                                color={item === selectedAnimal ? 'default' : 'darkGray'}
                                shape="square"
                                key={item}
                                onClick={() => setSelectedAnimal(item)}
                                disabled={isButtonDisabled}
                            >
                                {t(`animals.${item.toLowerCase()}s`)}
                            </Button>
                        );
                    })}
                </div>
                <CardsContainer>
                    {isLoading ? (
                        <Spinner />
                    ) : (
                        animals
                            .filter((animal) => ANIMAL_TYPE_BY_PREFIX[animal.type] === selectedAnimal)
                            .map((animal) => (
                                <AnimalCard
                                    animal={animal}
                                    key={animal.assetId}
                                    artefact={artefact as IArtefactV2}
                                    setClaimedNftsId={setClaimedNftsId}
                                >
                                    {animal.farmingParams &&
                                        'estimatedBasePowerFromHeight' in animal?.farmingParams && (
                                            <span className={st.potionCalculation}>
                                                {t('expected_fp_potion_text', {
                                                    farmingPower: animal.farmingParams.estimatedBasePowerFromHeight,
                                                })}
                                            </span>
                                        )}
                                </AnimalCard>
                            ))
                    )}
                </CardsContainer>

                {animals.length === 0 && (
                    <Alert color="warning text-center">
                        <Trans i18nKey="no_proper_arkimal" ns="PortfolioPage" />
                    </Alert>
                )}
            </ModalBody>
        </Modal>
    );
};

export default SelectAnimalModal;
