import { Trans, useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Alert, Modal, ModalBody, ModalHeader } from 'reactstrap';
import { useRecoilState } from 'recoil';

import { ANIMAL_TYPE_BY_PREFIX, INCOMPATIBLE_ITEMS_NON_DUCKS_GROUP, WEARABLE_ITEM_GROUP } from '$shared/constants';
import { IArtefactV2 } from '$shared/types';
import { IDuckDetailsV2 } from '$shared/types/ducks';

import { CardsContainer } from '$/components/Cards';
import Animal from '$/components/Cards/Animal';
import DuckV2 from '$/components/Cards/DuckV2';
import { duckConnectionsQueryKey } from '$/hooks/duck/useDuckСonnections';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import { DUCK_LIST_MODAL_TYPE } from '../../constants';
import useGetAvailableDucks from '../../hooks/useGetAvailableDucks';
import usePageData from '../../hooks/usePageData';
import { duckListModalTypeAtom } from '../../state/modals';
import st from '../artefacts.module.css';
import useGetAnimals from '../../hooks/useGetAnimals';
import { AllAnimalProps, AnimalType, IAnimalDetailsLocked } from '$shared/types/animals';
import { Turtle } from '$/components/Cards';
import { ITurtleDetailsLocked } from '$shared/types/turtles';
import Spinner from '$/components/common/Spinner';
import { useEffect, useMemo, useState } from 'react';
import Button from '$/components/common/Button';

const DuckCard = ({ duck, artefact }: { duck: IDuckDetailsV2; artefact: IArtefactV2 }): JSX.Element => {
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { data: potionFee } = useOracleStaticValue('potionFee');
    const { userAddress, authType } = useAuth();
    const { nftId: duckId } = useRouteParams();
    const invalidateQueryCache = useInvalidateQueryCache(duckConnectionsQueryKey(duckId));
    const [currentModelType, setCurrentModelType] = useRecoilState(duckListModalTypeAtom);
    const navigate = useNavigate();
    const { t } = useTranslation();

    const selectItem = useEffectiveCallback(async (duck: IDuckDetailsV2) => {
        let successMessage = '';
        try {
            if (!artefact) return;
            if (currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_DRESS) {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.wearItemToDuck,
                    authType,
                    duck.assetId,
                    artefact.assetId,
                    extraFee,
                );
                await waitForTransaction();
                successMessage = 'Worn successfully';
            } else if (currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_COPY) {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.copyDuck,
                    authType,
                    duck.assetId,
                    artefact.assetId,
                    extraFee,
                );
                await waitForTransaction();
            } else if (
                currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_POTION &&
                artefact.name === 'ART-POTION'
            ) {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.usePotion,
                    authType,
                    duck.assetId,
                    '',
                    artefact.assetId,
                    potionFee,
                );
                await waitForTransaction();
                successMessage = 'Farm Power has been reset';
            }

            await invalidateQueryCache();
            showSuccessMessage(t, successMessage);
            setCurrentModelType(DUCK_LIST_MODAL_TYPE.NONE);
            navigate(`/portfolio/${userAddress}/items`);
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(message, e));
        }
    });

    return (
        <DuckV2
            buttonText="Select"
            params={duck}
            onClick={selectItem}
            isAuth
            withoutLink
            withoutAuth
            withoutExtra
            key={duck.assetId}
        />
    );
};

const AnimalCard = ({ animal, artefact }: { animal: AllAnimalProps; artefact: IArtefactV2 }): JSX.Element => {
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { userAddress, authType } = useAuth();
    const [, setCurrentModelType] = useRecoilState(duckListModalTypeAtom);
    const navigate = useNavigate();
    const nftId = animal.assetId;
    const invalidateQueryCache = useInvalidateQueryCache(duckConnectionsQueryKey(nftId));
    const { t } = useTranslation();
    const animalType = ANIMAL_TYPE_BY_PREFIX[animal.type];

    const selectItem = useEffectiveCallback(async (animal: AllAnimalProps) => {
        try {
            if (!artefact) return;
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.wearItemToDuck,
                authType,
                animal.assetId,
                artefact.assetId,
                extraFee,
            );
            await waitForTransaction();
            await invalidateQueryCache();
            showSuccessMessage(t, 'Worn successfully');
            navigate(`/portfolio/${userAddress}/items`);
            setCurrentModelType(DUCK_LIST_MODAL_TYPE.NONE);
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(message, e));
        }
    });

    if (animal.type !== 'TRTL')
        return (
            <Animal
                params={animal as IAnimalDetailsLocked}
                isAuth
                withoutLink
                withoutAuth
                key={nftId}
                animalType={animalType as AnimalType}
                onClick={selectItem}
            />
        );

    return (
        <Turtle
            params={animal as ITurtleDetailsLocked}
            isAuth
            withoutLink
            withoutAuth
            key={nftId}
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

const SelectDuckModal = (): JSX.Element => {
    const { t } = useTranslation();
    const { artefact } = usePageData();
    const [currentModelType, setCurrentModelType] = useRecoilState(duckListModalTypeAtom);
    const availableDucks = useGetAvailableDucks();
    const { animals: availableAnimals, isLoading } = useGetAnimals();
    const lowerCaseType = artefact?.name?.replace('-', '_').toLowerCase();
    const [selectedAnimal, setSelectedAnimal] = useState(AnimalType.DUCKS);
    const animalButtons = Object.values(AnimalType);
    const [displayedCards, setDisplayedCards] = useState<AllAnimalProps[] | undefined>([]);
    const isDuckOnly = Object.keys(INCOMPATIBLE_ITEMS_NON_DUCKS_GROUP).includes(artefact?.name ?? '');

    const isOpen = Object.values(DUCK_LIST_MODAL_TYPE).some((modal) => modal === currentModelType);
    const onCloseModal = () => setCurrentModelType(DUCK_LIST_MODAL_TYPE.NONE);
    const animalList = useMemo(() => {
        let animals: Array<AllAnimalProps> = [];
        const forbiddenCombinationHeadTypes = ['HEAD', 'HELMET', 'MASK'];
        switch (currentModelType) {
            case DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_DRESS:
            case DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_COPY: {
                const artefactType = WEARABLE_ITEM_GROUP[artefact?.name ?? ''];
                animals = filterNfts(
                    [...availableDucks, ...availableAnimals],
                    artefactType,
                    forbiddenCombinationHeadTypes,
                );

                if (currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_COPY) {
                    return animals.filter(
                        (duck) =>
                            !duck.genotype.split('-')[1].startsWith('G') &&
                            ANIMAL_TYPE_BY_PREFIX[duck.type] === AnimalType.DUCKS,
                    );
                }

                if (isDuckOnly) {
                    return animals.filter((animal) => animal.type === AnimalType.DUCKS);
                }

                return animals;
            }
            case DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_POTION:
                return availableDucks.filter((duck) => duck.farmingParams?.stakedBefore);
        }
    }, [currentModelType, availableDucks, availableAnimals, artefact, isDuckOnly]);

    useEffect(() => {
        setDisplayedCards(animalList?.filter((animal) => ANIMAL_TYPE_BY_PREFIX[animal.type] === selectedAnimal));
    }, [animalList, selectedAnimal]);

    return (
        <Modal isOpen={isOpen} size="xl" toggle={onCloseModal}>
            <ModalHeader toggle={onCloseModal}>
                <Trans i18nKey={`artefacts.types.${lowerCaseType}.title`} />
            </ModalHeader>

            <ModalBody>
                <div className={st['selectDuckModal-textContainer']}>
                    <span>
                        <Trans i18nKey={`artefacts.types.${lowerCaseType}.description`} />
                    </span>
                    <span className={st.chooseDuckText}>
                        <Trans i18nKey="common.choose_arkimal" />
                    </span>
                </div>
                <div className={st.animalTypes}>
                    {animalButtons.map((item) => {
                        return (
                            <Button
                                color={item === selectedAnimal ? 'default' : 'darkGray'}
                                shape="square"
                                key={item}
                                onClick={() => setSelectedAnimal(item)}
                                disabled={isDuckOnly && item !== AnimalType.DUCKS}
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
                        displayedCards?.map((animal) => {
                            if (animal.type === 'DUCK') {
                                return (
                                    <DuckCard
                                        duck={animal as IDuckDetailsV2}
                                        key={animal.assetId}
                                        artefact={artefact as IArtefactV2}
                                    />
                                );
                            }
                            return (
                                <AnimalCard animal={animal} key={animal.assetId} artefact={artefact as IArtefactV2} />
                            );
                        })
                    )}
                </CardsContainer>

                {animalList?.length === 0 && (
                    <Alert color="warning text-center">
                        <Trans i18nKey="portfolio.no_proper_arkimal" />
                    </Alert>
                )}
            </ModalBody>
        </Modal>
    );
};

export default SelectDuckModal;
