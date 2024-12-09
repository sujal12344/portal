/* eslint-disable no-param-reassign */
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Duckling } from '$shared/types';
import { IDuckDetailsV2 } from '$shared/types/ducks';
import { isGenesis, isJackpot } from '$shared/domain/ducks';
import { Assets, DUCK_GENERATION_NAMES } from '$shared/constants';
import { toAsset } from '$shared/domain/amounts';
import { getAssetNameById } from '$shared/domain/constants';

import useArtefactUser from '$/hooks/items/useArtefactUser';
import useAuth from '$/hooks/useAuth';
import artefactService from '$/services/api/artefact';
import babyDuckService from '$/services/api/baby-duck';
import ducksService from '$/services/api/ducks';

import arrowRight from './assets/arrowRight.svg';
import Plus from './assets/plus.svg';
import DucklingImage from './assets/duckling.svg';
import DuckImage from './assets/duck.svg';
import st from './ItemCraftingPage.module.scss';
import { MergeableProps } from './assets/types';
import GenericItem from './components/GenericItem/GenericItem';
import ItemIsDuckModal from './components/ItemIsDuckModal/ItemIsDuckModal';
import useFetchMergingItemsByDataTx from './assets/useFetchMergingItemsByDataTx';
import MobilePopOver from './components/MobilePopOver/MobilePopOver';
import TransactionButton from './components/TransactionButton/TransactionButton';
import ItemIsDucklingModal from './components/ItemIsDuckModal/ItemIsDucklingModal';

const ItemCraftPage = (): JSX.Element => {
    const { userAddress } = useAuth();
    const { data: items, refetch } = useArtefactUser(userAddress);
    const { data: recipes } = useFetchMergingItemsByDataTx();
    const [mergeableItems, setMergeableItems] = useState<MergeableProps[] | undefined>();
    const [openPopOver, setOpenPopOver] = useState<string | null>(null);
    const [babyDucks, setBabyDucks] = useState([] as Duckling[]);
    const [isMobile, setIsMobile] = useState(false);
    const { t } = useTranslation();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedModal, setSelectedModal] = useState<number | null>(null);
    const [selectedBabyDucks, setSelectedBabyDucks] = useState([] as Duckling[]);
    const [ducks, setDucks] = useState([] as IDuckDetailsV2[]);
    const [selectedDucks, setSelectedDucks] = useState([] as IDuckDetailsV2[]);
    const [genValue, setGenValue] = useState<number | undefined>();

    const summedSelectedBabyDucksValue = useMemo(
        () => selectedBabyDucks.reduce((acc, duckling) => acc + (duckling?.growth || 0), 0),
        [selectedBabyDucks],
    );

    const ducksGenerationSum = useMemo(
        () =>
            selectedDucks.reduce((acc, item): number => {
                const generation = item.genotype.split('-')[1];
                return acc + DUCK_GENERATION_NAMES[generation].number;
            }, 0),
        [selectedDucks],
    );

    const handleResetSummedValue = () => {
        setSelectedBabyDucks([]);
    };

    const openModal = () => setIsModalOpen(true);
    const closeModal = () => setIsModalOpen(false);

    const getDucklings = async () => {
        try {
            const { data: babyDucks } = await babyDuckService.fetchBabyDucksForAddress(userAddress);
            const mostGrowthBabies = babyDucks.filter((baby) => baby.startPercentage !== undefined);
            const formatedDucklings = mostGrowthBabies.map((ducklings) => {
                if (ducklings.growth <= 10) {
                    ducklings.growth = 10 as integer;
                }
                return ducklings;
            });

            setBabyDucks(formatedDucklings);
        } catch (error) {
            console.error('getDucklings:', error);
        }
    };

    const getDucks = async () => {
        try {
            const ducks = await ducksService.fetchUserPageDucksV2(userAddress);
            const ducksGeneration = ducks.filter(
                ({ locks, name }) => locks.length === 0 && !isGenesis({ name }) && !isJackpot({ name }),
            );
            setDucks(ducksGeneration);
        } catch (error) {
            console.error('getDucks:', error);
        }
    };

    const getItemsToBeCrafted = () => {
        const itemsToBeCrafted: MergeableProps[] = [];

        for (const {
            amount,
            assetId,
            assetValue,
            name,
            baseItem,
            prize,
            secondaryItem,
            secondaryItemAmount,
            genValue,
            ducklingsPercent,
        } of recipes) {
            const prizeName = artefactService.getItemTitle(prize);
            const itemName = artefactService.getItemTitle(baseItem);
            const secondItemName = secondaryItem ? artefactService.getItemTitle(secondaryItem) : undefined;
            const prizeImage = artefactService.getItemImage(prize);
            const itemImage = artefactService.getItemImage(baseItem);
            const secondItemImage = secondaryItem ? artefactService.getItemImage(secondaryItem) : undefined;
            const quantityOwned =
                items?.filter(
                    ({ name: baseItemName, isStaked, onSale }) => baseItem === baseItemName && !isStaked && !onSale,
                ).length || 0;
            const quantityOwnedSecondItem =
                items?.filter(
                    ({ name: secondItemName, isStaked, onSale }) =>
                        secondaryItem === secondItemName && !isStaked && !onSale,
                ).length || 0;
            const quantityOwnedDucklings = babyDucks?.filter((duckiling) => duckiling.assetId).length || 0;

            itemsToBeCrafted.push({
                prize: {
                    name: prizeName,
                    url: prizeImage,
                },
                item: {
                    name: itemName,
                    url: itemImage,
                    quantityOwned,
                    secondaryItem: secondItemName,
                    secondUrl: secondItemImage,
                    quantityOwnedSecondary: quantityOwnedSecondItem,
                    secondaryItemAmount,
                    ducklingsPercent,
                    quantityOwnedDucklings,
                    secondItemImage,
                    genValue,
                    itemUsed: name,
                    amountNeeded: amount,
                },
                assetId,
                assetValue,
            });
        }
        setMergeableItems(itemsToBeCrafted);
    };

    const selectedRecipe = selectedModal !== null ? recipes[selectedModal] : null;

    const handlePopOver = (itemName: string) => {
        if (isMobile) {
            setOpenPopOver(openPopOver === itemName ? null : itemName);
        } else {
            setOpenPopOver(null);
        }
    };

    useEffect(() => {
        getItemsToBeCrafted();
        getDucklings();
        getDucks();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [items]);

    useEffect(() => {
        setIsMobile(window.innerWidth < 1024);
        const handleResize = () => {
            setIsMobile(window.innerWidth < 1024);
        };

        window.addEventListener('resize', handleResize);

        // Cleanup event listener on component unmount
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    const selectDuckButton = (value: number | undefined, index: number): JSX.Element => (
        <button
            type="button"
            className={st.button}
            onClick={() => {
                setGenValue(value);

                if (selectedModal !== index) {
                    setSelectedBabyDucks([]);
                    setSelectedDucks([]);
                }
                setSelectedModal(index);
                openModal();
            }}
        >
            {value ? 'Select Duck' : 'Select Ducklings'}
        </button>
    );

    return (
        <div className={st.mainContainer}>
            <div className={st.headerContent}>
                <h5>{t('item_crafting.subtitle')}</h5>
                <p>{t('item_crafting.how_crafting_text')}</p>
                {isMobile && <p>{t('item_crafting.how_crafting_text_mobile')}</p>}
            </div>
            <div className={st.craftingContainer}>
                <span className={st.youNeed}>{t('item_crafting.you_need')}</span>
                <span className={st.youCraft}>
                    {isMobile ? t('item_crafting.you_craft_mobile') : t('item_crafting.you_craft')}
                </span>
                {mergeableItems?.map(({ prize, item, assetId, assetValue }, ind) => (
                    <div
                        key={`crafting-${prize.name}-${item.itemUsed}-${item.secondaryItem || 'single'}`}
                        className={st.recipeContainer}
                    >
                        <GenericItem
                            itemImage={prize.url}
                            itemName={prize.name}
                            isPrize
                            targetId={`${item.itemUsed}_${item.amountNeeded}`}
                            key={`${prize.name}${item.name}${item.amountNeeded}`}
                        />
                        <div className={st.arrowContainer}>
                            <img src={arrowRight} alt="arrow" className={st.arrow} />
                            <TransactionButton
                                item={recipes[ind]}
                                ducksSelectedRecipe={selectedModal !== null ? recipes[selectedModal] : undefined}
                                ducks={selectedDucks}
                                artefacts={items}
                                prize={prize.name}
                                assetId={assetId}
                                assetValue={assetValue}
                                refetch={refetch}
                                t={t}
                                disabled={
                                    item.amountNeeded > item.quantityOwned ||
                                    (item.secondaryItemAmount
                                        ? item.secondaryItemAmount > item.quantityOwnedSecondary
                                        : false) ||
                                    (item.ducklingsPercent
                                        ? item.ducklingsPercent > summedSelectedBabyDucksValue
                                        : false) ||
                                    (item.genValue ? selectedDucks.length < 0 : false)
                                }
                                ducklings={selectedBabyDucks}
                                summedSelectedBabyDucksValue={summedSelectedBabyDucksValue}
                                ducklingPercentage={item.ducklingsPercent}
                                onResetSummedValue={handleResetSummedValue}
                            />
                            {assetValue > 0 && (
                                <span>
                                    {t('common.cost')} {toAsset(assetValue, getAssetNameById(assetId) as keyof Assets)}{' '}
                                    {getAssetNameById(assetId)}{' '}
                                </span>
                            )}
                        </div>
                        <div className={st.itemsContainer}>
                            {item.secondaryItem && (
                                <GenericItem
                                    itemImage={item.secondItemImage}
                                    itemName={item.secondaryItem}
                                    amountNeeded={item.secondaryItemAmount}
                                    amountOwned={item.quantityOwnedSecondary}
                                    key={`${item.secondaryItem}${item.secondaryItemAmount}`}
                                />
                            )}
                            {!item.secondaryItem && (item.ducklingsPercent || item.genValue) && (
                                <>
                                    {!item.genValue ? (
                                        <GenericItem
                                            itemImage={DucklingImage}
                                            amountNeeded={item.ducklingsPercent}
                                            isDuckling
                                            amountOwned={summedSelectedBabyDucksValue}
                                            customAlt="duckling"
                                            classNames={st.itemImage}
                                        >
                                            {selectDuckButton(item.genValue, ind)}
                                        </GenericItem>
                                    ) : (
                                        <GenericItem
                                            itemImage={DuckImage}
                                            amountNeeded={item.genValue}
                                            amountOwned={ducksGenerationSum}
                                            classNames={st.imageDuck}
                                            customAlt="duck"
                                        >
                                            {selectDuckButton(item.genValue, ind)}
                                        </GenericItem>
                                    )}
                                </>
                            )}
                            {(item.secondaryItem || item.genValue || item.ducklingsPercent) && (
                                <img src={Plus} alt="plus" className={st.plusImage} />
                            )}
                            <GenericItem
                                itemName={item.name}
                                itemImage={item.url}
                                amountNeeded={item.amountNeeded}
                                amountOwned={item.quantityOwned}
                            />
                        </div>
                        <MobilePopOver
                            isOpen={openPopOver === prize.name}
                            toggle={() => handlePopOver(prize.name)}
                            target={`${item.itemUsed}_${item.amountNeeded}`}
                            t={t}
                            item={item}
                            prize={prize.name}
                            buttonData={recipes[ind]}
                            artefacts={items}
                            assetId={assetId}
                            assetValue={assetValue}
                            refetch={refetch}
                            disabled={
                                item.amountNeeded > item.quantityOwned ||
                                (item.secondaryItemAmount
                                    ? item.secondaryItemAmount > item.quantityOwnedSecondary
                                    : false) ||
                                (item.ducklingsPercent
                                    ? item.ducklingsPercent > summedSelectedBabyDucksValue
                                    : false) ||
                                (item.genValue ? selectedDucks.length < 0 : false)
                            }
                            ducks={selectedDucks}
                            ducklings={selectedBabyDucks}
                            summedSelectedBabyDucksValue={summedSelectedBabyDucksValue}
                            onResetSummedValue={handleResetSummedValue}
                            ducksSelectedRecipe={selectedModal !== null ? recipes[selectedModal] : undefined}
                            SelectDuckButton={selectDuckButton(item.genValue, ind)}
                        />
                    </div>
                ))}

                {!genValue ? (
                    <ItemIsDucklingModal
                        duckArray={babyDucks}
                        isOpen={isModalOpen}
                        closeModal={closeModal}
                        selectedDucklings={selectedBabyDucks}
                        setSelectedDucklings={setSelectedBabyDucks}
                        summedSelectedBabyDucksValue={summedSelectedBabyDucksValue}
                        selectedRecipe={selectedRecipe}
                        key={`babyDuck-modal-${selectedRecipe?.ducklingsPercent}-${selectedRecipe?.prize}`}
                    />
                ) : (
                    <ItemIsDuckModal
                        duckArray={ducks}
                        isOpen={isModalOpen}
                        closeModal={closeModal}
                        selectedDucks={selectedDucks}
                        setSelectedDucks={setSelectedDucks}
                        genValue={genValue}
                        sumDucksGeneration={ducksGenerationSum}
                        key="duck-modal"
                    />
                )}
            </div>
        </div>
    );
};

export default ItemCraftPage;
