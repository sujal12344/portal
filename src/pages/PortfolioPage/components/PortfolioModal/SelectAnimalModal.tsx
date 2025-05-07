import { useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil';
import {
    claimedNftsIdAtom,
    portfolioAnimalModalConfigsAtom,
    portfolioModalAtom,
    portfolioMoreModalAtom,
} from '../../utils/atoms';
import { CardsContainer } from '$/components/Cards';
import { Trans, useTranslation } from 'react-i18next';
import { Modal, ModalHeader, ModalBody, Alert } from 'reactstrap';
import st from './PortfolioModal.module.scss';
import PortfolioCardComponent from '../PortfolioCardComponent';
import useAuth from '$/hooks/useAuth';
import useUserPageNfts from '../../hooks/useUserPageNfts';
import { QueryClient } from 'react-query';
import { ANIMAL_TYPE_BY_PREFIX, INCOMPATIBLE_ITEMS_NON_DUCKS_GROUP, WEARABLE_ITEM_GROUP } from '$shared/constants';
import { selectTransactionByCode } from '../../utils/transactions';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { ModalConfigsFilterActions } from '../../utils/types';
import { selectModalTexts } from '../../utils/functions';
import { AllAnimalProps, AnimalConnection, AnimalType } from '$shared/types/animals';
import Button from '$/components/common/Button';
import { useEffect, useState } from 'react';
import Spinner from '$/components/common/Spinner';
import { ANIMAL_PREFIXES } from '$shared/enums';
import { IDuckDetailsLocked } from '$shared/types/ducks';
import useCalculateFPAfterPotion from '../../hooks/useCalculateFPAfterPotion';

const SelectAnimalModal = ({ queryClient }: { queryClient: QueryClient }) => {
    const { userAddress, authType } = useAuth();
    const { t } = useTranslation();
    const [open, setOpen] = useRecoilState(portfolioModalAtom);
    const setMoreModalOpen = useSetRecoilState(portfolioMoreModalAtom);
    const setClaimedNftsId = useSetRecoilState(claimedNftsIdAtom);
    const { queryBy, itemProperties, filterAction, itemId } = useRecoilValue(portfolioAnimalModalConfigsAtom);
    const { data, isFetched, refetch } = useUserPageNfts(queryBy, userAddress, queryClient, {});
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { data: potionFee } = useOracleStaticValue('potionFee');
    const [selectedAnimal, setSelectedAnimal] = useState(AnimalType.DUCKS);
    const [allowedAnimals, setAllowedAnimals] = useState<AnimalType[] | null>([AnimalType.DUCKS]);
    const animalButtons = Object.values(AnimalType);
    const artefactType = WEARABLE_ITEM_GROUP[itemProperties?.name];
    const isDuckOnly = Object.keys(INCOMPATIBLE_ITEMS_NON_DUCKS_GROUP).includes(itemProperties?.name);
    let fee = extraFee;
    const nfts = data as AllAnimalProps[] | undefined; // useUserPageNfts return a unknown type, so it's needed here.
    const { data: potionData } = useCalculateFPAfterPotion(nfts, {
        isEnabled: filterAction === ModalConfigsFilterActions.POTION,
    });

    const filteredNfts = (() => {
        if (!isFetched || !nfts) return;

        if (filterAction === ModalConfigsFilterActions.MORE) return [];

        const unlockedNfts = nfts?.filter((nft) => nft.locks.length === 0);

        if (filterAction === ModalConfigsFilterActions.FARMING) {
            const stakeItemLetter: string = itemProperties;
            return unlockedNfts?.filter(
                (nft) => nft.name.endsWith('-JU') || nft.name[nft.name.length - 1] === stakeItemLetter,
            );
        }
        if (filterAction === ModalConfigsFilterActions.VEGG_FARMING) {
            const stakeItemLetter: string = itemProperties;
            return (unlockedNfts as IDuckDetailsLocked[])?.filter(
                (nft) =>
                    nft.oldRarity >= 70 &&
                    (nft.name.endsWith('-JU') || nft.name[nft.name.length - 1] === stakeItemLetter),
            );
        }
        if (filterAction === ModalConfigsFilterActions.WEAR) {
            const forbiddenCombinationHeadTypes = ['HEAD', 'HELMET', 'MASK'];
            // TODO: create a separate wearable const for each animal to blocks weird combinations.

            const filteredNfts = unlockedNfts?.filter(
                (
                    animal, // doesn't matter what connection have here since that we don't need the animal id or duck id
                ) =>
                    (animal.connections as AnimalConnection[])?.every(
                        (con) =>
                            artefactType !== con.type &&
                            !(
                                forbiddenCombinationHeadTypes.includes(con.type) &&
                                forbiddenCombinationHeadTypes.includes(artefactType)
                            ),
                    ) &&
                    (!animal.name.endsWith('-JU') || (animal.name.endsWith('-JU') && artefactType === 'PET')),
            );

            if (isDuckOnly) {
                if (itemProperties.name === 'ART-POMP') {
                    return filteredNfts?.filter(
                        (nft) =>
                            ANIMAL_TYPE_BY_PREFIX[nft.type] === AnimalType.DUCKS &&
                            !nft.name.split('-')[1].startsWith('S') &&
                            !nft.name.split('-')[2].startsWith('G') &&
                            !nft.canBreed,
                    );
                }
                return filteredNfts?.filter((nft) => ANIMAL_TYPE_BY_PREFIX[nft.type] === AnimalType.DUCKS);
            }

            return filteredNfts;
        }
        if (filterAction === ModalConfigsFilterActions.POTION) {
            fee = potionFee;
            return potionData;
        }
        if (filterAction === ModalConfigsFilterActions.MIRROR) {
            return unlockedNfts?.filter((nft) => {
                const [animalType, , suffix] = nft.name.split('-');
                if (animalType === ANIMAL_PREFIXES.DUCK) {
                    return suffix !== 'JU' && !suffix.startsWith('G');
                }
                return suffix !== 'JU' && !suffix.startsWith('G') && !suffix.startsWith('O');
            });
        }

        return unlockedNfts;
    })();

    const animalType = Array.isArray(queryBy)
        ? queryBy.find((item) => item === selectedAnimal)
        : Object.values(AnimalType).find((item) => item === queryBy);
    const { description, header } = selectModalTexts(filterAction as ModalConfigsFilterActions, t, animalType);

    useEffect(() => {
        if (open) {
            switch (filterAction) {
                case ModalConfigsFilterActions.MANTLE:
                case ModalConfigsFilterActions.POTION:
                case ModalConfigsFilterActions.GLASSES:
                    setSelectedAnimal(AnimalType.DUCKS);
                    setAllowedAnimals([AnimalType.DUCKS]);
                    break;
                case ModalConfigsFilterActions.MIRROR:
                    setSelectedAnimal(animalType as AnimalType);
                    setAllowedAnimals(queryBy as AnimalType[]);
                    break;
                case ModalConfigsFilterActions.FARMING:
                case ModalConfigsFilterActions.VEGG_FARMING:
                    setAllowedAnimals([animalType as AnimalType]);
                    setSelectedAnimal(animalType as AnimalType);
                    break;
                default:
                    setSelectedAnimal(AnimalType.DUCKS);
                    setAllowedAnimals(null);
            }
        }
    }, [open, filterAction, animalType, queryBy]);

    return (
        <Modal isOpen={open} size="xl" toggle={() => setOpen(false)}>
            <ModalHeader toggle={() => setOpen(false)}>
                <span>{header}</span>
            </ModalHeader>

            <ModalBody>
                <span className={st.description}>
                    <span>{description}</span>
                </span>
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
                    {filteredNfts
                        ?.filter((animal) => ANIMAL_TYPE_BY_PREFIX[animal.type] === selectedAnimal)
                        .map((animal) => (
                            <PortfolioCardComponent
                                key={animal.assetId}
                                nftType={queryBy}
                                params={animal}
                                itemType={animal.type}
                                withoutLink
                                buttonText={t('common.select')}
                                onClick={async () => {
                                    await selectTransactionByCode({
                                        authType,
                                        t,
                                        extraFee: fee,
                                        animalId: animal.assetId,
                                        transactionCode: filterAction,
                                        stakeItemColor: itemProperties, // this just exist when the action is farming
                                        nftType: animal.type,
                                        artefactId: itemId,
                                        itemName: animal.name,
                                        artefact: itemProperties,
                                    });
                                    setMoreModalOpen(false);
                                    setOpen(false);
                                    setClaimedNftsId(`${animal.assetId}${itemId}${itemProperties}`);
                                    refetch();
                                }}
                            >
                                {animal.farmingParams && 'estimatedBasePowerFromHeight' in animal?.farmingParams && (
                                    <span className={st.potionCalculation}>
                                        {t('portfolio.expected_fp_potion_text', {
                                            farmingPower: animal.farmingParams.estimatedBasePowerFromHeight,
                                        })}
                                    </span>
                                )}
                            </PortfolioCardComponent>
                        ))}
                </CardsContainer>

                {!isFetched && <Spinner />}

                {filteredNfts?.length === 0 && isFetched && (
                    <Alert color="warning text-center">
                        <Trans i18nKey="portfolio.no_proper_arkimal" />
                    </Alert>
                )}
            </ModalBody>
        </Modal>
    );
};

export default SelectAnimalModal;
