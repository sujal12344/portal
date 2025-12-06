import { ArGlasses, EmptyPerch, FreeMantle } from '$/components/Cards';
import { AnimalType } from '$shared/types/animals';
import PeteCard from '$/components/Cards/PeteCard/PeteCard';
import EmptyStakingItem from '$/components/Cards/EmptyStakingItem';
import { reduceListItemsArtifacts, reduceListItemsWar, selectButtonText } from '../../../utils/functions';
import AbstractArtefactV2 from '$/components/Cards/Artefact/AbstractArtefactV2';
import { useSetRecoilState } from 'recoil';
import {
    claimedNftsIdAtom,
    portfolioAnimalModalConfigsAtom,
    portfolioModalAtom,
    portfolioMoreModalAtom,
} from '$/pages/PortfolioPage/utils/atoms';
import { useTranslation } from 'react-i18next';
import { INCOMPATIBLE_ITEMS_NON_DUCKS_GROUP, WEARABLE_ITEM_GROUP } from '$shared/constants';
import { IArtefactV2 } from '$shared/types/items';
import { ModalConfigsFilterActions, PortfolioTabs } from '$/pages/PortfolioPage/utils/types';
import { selectTransactionByCode } from '$/pages/PortfolioPage/utils/transactions';
import useAuth from '$/hooks/useAuth';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { CONTAINABLE_ITEMS, MATERIAL_ITEMS, REBIRTH_USE_ITEMS, STAKEABLE_ITEMS } from '$shared/services/artefact';
import { ArtefactType } from '$shared/types';
import useTaskCompletionCheck from '$/hooks/tasks/useTaskCompletionCheck';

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
    const { t } = useTranslation(['ArtefactsTypes', 'PortfolioPage', 'translations'], { nsMode: 'fallback' });
    const { authType } = useAuth();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { checkTaskCompletion } = useTaskCompletionCheck();
    const setOpenModal = useSetRecoilState(portfolioModalAtom);
    const setMoreModalOpen = useSetRecoilState(portfolioMoreModalAtom);
    const setModalConfigs = useSetRecoilState(portfolioAnimalModalConfigsAtom);
    const setClaimedNftsId = useSetRecoilState(claimedNftsIdAtom);
    const disabledItems = [
        'ART-FREEGENE',
        'ART-FIXGENE',
        'ART-SNOWBALL',
        'ART-FELCPN',
        'ART-CANCPN',
        ...REBIRTH_USE_ITEMS,
        ...MATERIAL_ITEMS,
    ];

    const handleOpenModalForStake = (animalType: AnimalType, stakeItemLetter: string, isVPerch = false) => {
        setOpenModal(true);
        setModalConfigs((prev) => ({
            ...prev,
            queryBy: animalType,
            unlocked: true,
            itemProperties: stakeItemLetter,
            filterAction: isVPerch ? ModalConfigsFilterActions.VEGG_FARMING : ModalConfigsFilterActions.FARMING,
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
    const handleSelectArtefact = async (itemProperties: IArtefactV2) => {
        const { name, assetId } = itemProperties;

        if (disabledItems.includes(name)) return;

        if (name === 'ART-POTION') {
            setOpenModal(true);
            setModalConfigs((prev) => ({
                ...prev,
                queryBy: AnimalType.DUCKS,
                unlocked: true,
                filterAction: ModalConfigsFilterActions.POTION,
                itemProperties,
                itemId: assetId,
                name,
            }));
            return;
        }
        if (name === 'ART-MIRROR') {
            setOpenModal(true);
            setModalConfigs((prev) => ({
                ...prev,
                queryBy: [AnimalType.DUCKS, AnimalType.EAGLES, AnimalType.FELINES],
                unlocked: true,
                filterAction: ModalConfigsFilterActions.MIRROR,
                itemProperties,
                itemId: assetId,
                name,
            }));
            return;
        }

        if (Object.keys(WEARABLE_ITEM_GROUP).includes(name)) {
            setOpenModal(true);
            setModalConfigs((prev) => ({
                ...prev,
                queryBy: Object.keys(INCOMPATIBLE_ITEMS_NON_DUCKS_GROUP).includes(name)
                    ? AnimalType.DUCKS
                    : 'ALL-CLASSES',
                unlocked: true,
                filterAction: ModalConfigsFilterActions.WEAR,
                itemProperties,
                itemId: assetId,
                name,
            }));
            return;
        }

        const TRANSACTION_MAP = [
            { condition: name.includes('ART-FEED'), code: ModalConfigsFilterActions.FEED, closeModal: true },
            { condition: name === 'ART-SNW_GLBES', code: ModalConfigsFilterActions.SHAKE, closeMoreModal: true },
            {
                condition: STAKEABLE_ITEMS.includes(name as ArtefactType),
                code: ModalConfigsFilterActions.STAKE_ITEM,
                closeMoreModal: true,
            },
            {
                condition: CONTAINABLE_ITEMS.includes(name.toUpperCase() as ArtefactType),
                code: ModalConfigsFilterActions.HOUSE,
                closeMoreModal: true,
            },
            {
                condition: name.includes('ART-MUTARIUM'),
                code: ModalConfigsFilterActions.REDEEM_MUTARIUM,
                closeMoreModal: true,
            },
            {
                condition: name === 'DUCK-MANTLE-0',
                code: ModalConfigsFilterActions.IMPORT_MANTLE,
                closeMoreModal: true,
            },
        ];

        for (const { condition, code, closeModal, closeMoreModal } of TRANSACTION_MAP) {
            if (condition) {
                await selectTransactionByCode({
                    authType,
                    t,
                    extraFee,
                    transactionCode: code,
                    artefact: itemProperties,
                });
                if (closeModal) setOpenModal(false);
                if (closeMoreModal) setMoreModalOpen(false);
                setClaimedNftsId(`${assetId}${name}`);

                // Check for task completion after transaction
                try {
                    await checkTaskCompletion();
                } catch (error) {
                    console.error('[PortfolioItemCard] Failed to check task completion:', error);
                }
                return;
            }
        }

        setOpenModal(true);
        setModalConfigs((prev) => ({ ...prev, queryBy: PortfolioTabs.ITEM, unlocked: true, itemProperties }));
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

    if (params && !Array.isArray(params)) {
        if (isForModal && itemType === 'artefacts') {
            if (itemType === 'artefacts') {
                return (
                    <AbstractArtefactV2
                        key={params.assetId}
                        artefact={params}
                        onClick={() => (onClick ? onClick() : handleSelectArtefact(params))}
                        footerButtonText={selectButtonText(t, params)}
                        disabled={
                            disabledItems.includes(params.name) ||
                            (CONTAINABLE_ITEMS.includes(params.name) && !!params.lockedIn) ||
                            params.onSale
                        }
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
                                key={`perch-${key}-${value}`}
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
                                key={`sand-${key}-${value}`}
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
                                key={`vPerch-${key}-${value}`}
                                isVPerch
                                color={key}
                                num={value as number}
                                onClick={() =>
                                    onClick ? onClick() : handleOpenModalForStake(AnimalType.DUCKS, key, true)
                                }
                            />
                        );
                    }
                    if (itemType === 'mutariums') {
                        return (
                            <EmptyStakingItem
                                key={`mutarium-${key}-${value}`}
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
                                key={`docking-${key}-${value}`}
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
                                key={`battleground-${key}-${value}`}
                                animalType={AnimalType.FELINES}
                                color={key}
                                num={value as number}
                                onClick={() => (onClick ? onClick() : handleOpenModalForStake(AnimalType.FELINES, key))}
                            />
                        );
                    }
                    if (itemType === 'garages') {
                        return (
                            <EmptyStakingItem
                                key={`garages-${key}-${value}`}
                                animalType={AnimalType.EAGLES}
                                color={key}
                                num={value as number}
                                onClick={() => (onClick ? onClick() : handleOpenModalForStake(AnimalType.EAGLES, key))}
                                isSingular={false}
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
                                handleSelectArtefact(item);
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
                                footerButtonText={selectButtonText(t, item, count)}
                                disabled={
                                    count === 1 &&
                                    (disabledItems.includes(item.name) ||
                                        (CONTAINABLE_ITEMS.includes(item.name as ArtefactType) && !!item.lockedIn))
                                }
                            />
                        );
                    })}
                </>
            );
        }
        if (itemType === 'mantles') {
            return (
                <>
                    {reduceListItemsWar(params)
                        .filter(({ artefact }) => !artefact.blacklisted)
                        .map(
                            ({ assetId, count, artefact }) =>
                                count > 0 && (
                                    <FreeMantle
                                        key={assetId}
                                        artefact={artefact}
                                        num={count}
                                        onMantleUpgraded={() => setClaimedNftsId(`${artefact.id} ${artefact.level}`)}
                                        onClick={() =>
                                            onClick
                                                ? onClick()
                                                : handleOpenModalDefault(
                                                      AnimalType.DUCKS,
                                                      ModalConfigsFilterActions.MANTLE,
                                                      artefact.id,
                                                  )
                                        }
                                        updateState={setClaimedNftsId}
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
