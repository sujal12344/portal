import { ArGlasses, EmptyPerch, FreeMantle } from '$/components/Cards';
import { AnimalType } from '$shared/types/animals';
import PeteCard from '$/components/Cards/PeteCard/PeteCard';
import EmptyStakingItem from '$/components/Cards/EmptyStakingItem';
import { reduceListItemsArtifacts, reduceListItemsWar } from '../../../utils/functions';
import AbstractArtefactV2 from '$/components/Cards/Artefact/AbstractArtefactV2';
import { useRecoilState, useSetRecoilState } from 'recoil';
import {
    claimedNftsIdAtom,
    portfolioAnimalModalConfigsAtom,
    portfolioModalAtom,
    portfolioMoreModalAtom,
} from '$/pages/PortfolioPage/utils/atoms';
import { ARTEFACT_TYPE } from '$shared/enums';
import { useTranslation } from 'react-i18next';
import { WEARABLE_ITEM_GROUP } from '$shared/constants';
import { IArtefactV2 } from '$shared/types/items';
import { ModalConfigsFilterActions, PortfolioTabs } from '$/pages/PortfolioPage/utils/types';
import { selectTransactionByCode } from '$/pages/PortfolioPage/utils/transactions';
import useAuth from '$/hooks/useAuth';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { STAKEABLE_ITEMS } from '$shared/services/artefact';
import { ArtefactType } from '$shared/types';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';

const PortfolioItemCard = ({
    itemType,
    params,
    isForModal = false,
    onClick,
}: {
    itemType?: string;
    params;
    isForModal?: boolean;
    onClick?;
}) => {
    const { t } = useTranslation();
    const { authType } = useAuth();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const setOpenModal = useSetRecoilState(portfolioModalAtom);
    const setMoreModalOpen = useSetRecoilState(portfolioMoreModalAtom);
    const setModalConfigs = useSetRecoilState(portfolioAnimalModalConfigsAtom);
    const setClaimedNftsId = useSetRecoilState(claimedNftsIdAtom);

    const handleOpenModalForStake = (animalType: AnimalType, stakeItemLetter: string) => {
        setOpenModal(true);
        setModalConfigs((prev) => ({
            ...prev,
            queryBy: animalType,
            unlocked: true,
            itemProperties: stakeItemLetter,
            filterAction: ModalConfigsFilterActions.FARMING,
        }));
    };
    const handleOpenModalDefault = (
        animalType: AnimalType,
        transactionCode: ModalConfigsFilterActions,
        itemId?: string,
    ) => {
        setOpenModal(true);
        setModalConfigs((prev) => ({
            ...prev,
            queryBy: animalType,
            unlocked: true,
            filterAction: transactionCode,
            itemId,
        }));
    };

    const handleSelectArtefact = async (itemName: string, itemProperties: IArtefactV2, itemId: string) => {
        if (itemName === 'ART-FREEGENE' || itemName === 'ART-FIXGENE') {
            return;
        }
        if (itemName === 'ART-POTION') {
            setOpenModal(true);
            setModalConfigs((prev) => ({
                ...prev,
                queryBy: AnimalType.DUCKS,
                unlocked: true,
                filterAction: ModalConfigsFilterActions.POTION,
                itemProperties,
                itemId,
                itemName,
            }));
        } else if (Object.keys(WEARABLE_ITEM_GROUP).includes(itemName)) {
            setOpenModal(true);
            setModalConfigs((prev) => ({
                ...prev,
                queryBy: 'ALL-CLASSES',
                unlocked: true,
                filterAction: ModalConfigsFilterActions.WEAR,
                itemProperties,
                itemId,
                itemName,
            }));
        } else if (itemName.includes('ART-FEED')) {
            await selectTransactionByCode({
                authType,
                t,
                extraFee,
                transactionCode: ModalConfigsFilterActions.FEED,
                artefactId: itemId,
                itemName,
            });
            setOpenModal(false);
            setClaimedNftsId(`${itemId}${itemName}`);
        } else if (itemName === 'ART-SNW_GLBES') {
            // skelenton already have a button for wear him, if add here probably would bug UI.
            await selectTransactionByCode({
                authType,
                t,
                extraFee,
                transactionCode: ModalConfigsFilterActions.SHAKE,
                artefactId: itemId,
                itemName,
            });
            setMoreModalOpen(false);
            setClaimedNftsId(`${itemId}${itemName}`);
        } else if (STAKEABLE_ITEMS.includes(itemName as ArtefactType)) {
            await selectTransactionByCode({
                authType,
                t,
                extraFee,
                transactionCode: ModalConfigsFilterActions.STAKE_ITEM,
                artefactId: itemId,
                itemName,
            });
            setMoreModalOpen(false);
            setClaimedNftsId(`${itemId}${itemName}`);
        } else if (itemName.includes('ART-MUTARIUM')) {
            await selectTransactionByCode({
                authType,
                t,
                extraFee,
                transactionCode: ModalConfigsFilterActions.REDEEM_MUTARIUM,
                artefactId: itemId,
                itemName,
            });
            setMoreModalOpen(false);
            setClaimedNftsId(`${itemId}${itemName}`);
        } else {
            setOpenModal(true);
            setModalConfigs((prev) => ({ ...prev, queryBy: PortfolioTabs.ITEM, unlocked: true, itemProperties }));
        }
    };

    const handleOpenModalForMoreItems = (itemProperties: IArtefactV2) => {
        setMoreModalOpen(true);
        setModalConfigs((prev) => ({
            ...prev,
            queryBy: PortfolioTabs.ITEM,
            filterAction: ModalConfigsFilterActions.MORE,
            itemProperties,
        }));
    };

    if (itemType === 'arGlasses' && params > 0) {
        return (
            <ArGlasses
                key={`glasses-${params}`}
                num={params}
                onClick={() =>
                    onClick ? onClick() : handleOpenModalDefault(AnimalType.DUCKS, ModalConfigsFilterActions.GLASSES)
                }
            />
        );
    }

    if (!Array.isArray(params)) {
        if (isForModal && itemType === 'artefacts') {
            if (itemType === 'artefacts') {
                return (
                    <AbstractArtefactV2
                        key={params.assetId}
                        artefact={params}
                        onClick={() =>
                            onClick ? onClick() : handleSelectArtefact(params.name, params, params.assetId)
                        }
                        footerButtonText={t('artefact.use')}
                    />
                );
            }
        }

        return (
            <>
                {Object.entries(params).map(([key, value]) => {
                    if (value === 0) return null;

                    if (itemType === 'perches') {
                        return (
                            <EmptyStakingItem
                                key={`perch-${key}`}
                                animalType={AnimalType.DUCKS}
                                color={key}
                                num={value as number}
                                onClick={() => (onClick ? onClick() : handleOpenModalForStake(AnimalType.DUCKS, key))}
                            />
                        );
                    }
                    if (itemType === 'sands') {
                        return (
                            <EmptyStakingItem
                                key={`sand-${key}`}
                                animalType={AnimalType.TURTLES}
                                color={key}
                                num={value as number}
                                onClick={() => (onClick ? onClick() : handleOpenModalForStake(AnimalType.TURTLES, key))}
                            />
                        );
                    }
                    if (itemType === 'vPerches') {
                        return (
                            <EmptyPerch
                                key={`vPerch-${key}`}
                                isVPerch
                                color={key}
                                num={value as number}
                                onClick={() => (onClick ? onClick() : handleOpenModalForStake(AnimalType.DUCKS, key))}
                            />
                        );
                    }
                    if (itemType === 'mutariums') {
                        return (
                            <EmptyStakingItem
                                key={`mutarium-${key}`}
                                animalType={AnimalType.MUTANTS}
                                color={key}
                                num={value as number}
                                onClick={() => (onClick ? onClick() : handleOpenModalForStake(AnimalType.MUTANTS, key))}
                            />
                        );
                    }
                    if (itemType === 'dockings') {
                        return (
                            <EmptyStakingItem
                                key={`docking-${key}`}
                                animalType={AnimalType.CANINES}
                                color={key}
                                num={value as number}
                                onClick={() => (onClick ? onClick() : handleOpenModalForStake(AnimalType.CANINES, key))}
                            />
                        );
                    }
                    if (itemType === 'battlegrounds') {
                        return (
                            <EmptyStakingItem
                                key={`battleground-${key}`}
                                animalType={AnimalType.FELINES}
                                color={key}
                                num={value as number}
                                onClick={() => (onClick ? onClick() : handleOpenModalForStake(AnimalType.FELINES, key))}
                            />
                        );
                    }
                    return null;
                })}
            </>
        );
    }

    if (Array.isArray(params)) {
        if (itemType === 'artefacts') {
            return (
                <>
                    {reduceListItemsArtifacts(params).map(({ item, count }) => {
                        const handleClick = () => {
                            if (onClick) {
                                onClick();
                            } else if (count === 1) {
                                handleSelectArtefact(item.name, item, item.assetId);
                            } else {
                                handleOpenModalForMoreItems(item);
                            }
                        };

                        return (
                            <AbstractArtefactV2
                                key={item.assetId}
                                artefact={item}
                                num={count}
                                onClick={handleClick}
                                footerButtonText={count === 1 ? t('artefact.use') : t('artefact.more')}
                            />
                        );
                    })}
                </>
            );
        }
        if (itemType === 'mantles') {
            return (
                <>
                    {reduceListItemsWar(params).map(
                        ({ artefactId, count, artefact }) =>
                            count > 0 && (
                                <FreeMantle
                                    key={artefactId}
                                    artefact={artefact}
                                    num={count}
                                    onMantleUpgraded={() => console.log('SHOULD CREATE THIS LATER')}
                                    onClick={() =>
                                        onClick
                                            ? onClick()
                                            : handleOpenModalDefault(
                                                  AnimalType.DUCKS,
                                                  ModalConfigsFilterActions.MANTLE,
                                                  artefact.id,
                                              )
                                    }
                                />
                            ),
                    )}
                </>
            );
        }
        if (itemType === 'petes') {
            return (
                <>
                    {params.map((item) => (
                        <PeteCard key={item.assetId} nft={item} onClick={() => onClick()} />
                    ))}
                </>
            );
        }
    }

    return null;
};

export default PortfolioItemCard;
