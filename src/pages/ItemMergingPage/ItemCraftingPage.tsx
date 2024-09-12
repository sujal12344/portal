import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import ContentWrapper from '$/components/layout/ContentWrapper';
import useArtefactUser from '$/hooks/items/useArtefactUser';
import useAuth from '$/hooks/useAuth';
import artefactService from '$/services/api/artefact';

import arrowRight from './assets/arrowRight.svg';
import st from './ItemCraftingPage.module.scss';
import TransactionButton from './components/TransactionButton/TransactionButton';
import MobilePopOver from './components/MobilePopOver/MobilePopOver';
import useFetchMergingItemsByDataTx from './assets/useFetchMergingItemsByDataTx';
import { MergeableProps } from './assets/types';

const ItemCraftPage = (): JSX.Element => {
    const { userAddress } = useAuth();
    const { data: items, refetch } = useArtefactUser(userAddress);
    const { data: recipes } = useFetchMergingItemsByDataTx();
    const [mergeableItems, setMergeableItems] = useState<MergeableProps[] | undefined>();
    const [openPopOver, setOpenPopOver] = useState<string | null>(null);
    const [isMobile, setIsMobile] = useState(false);
    const { t } = useTranslation();

    const getItemsToBeCrafted = () => {
        const itemsToBeCrafted: MergeableProps[] = [];

        for (const { amount, assetId, assetValue, name, prize } of recipes) {
            const prizeImage = artefactService.getItemImage(prize);
            const prizeName = artefactService.getItemTitle(prize);
            const itemImage = artefactService.getItemImage(name);
            const itemName = artefactService.getItemTitle(name);
            const quantityOwned =
                items?.filter(({ name: itemName, isStaked, onSale }) => name === itemName && !isStaked && !onSale)
                    .length || 0;

            itemsToBeCrafted.push({
                prize: {
                    name: prizeName,
                    url: prizeImage,
                },
                item: {
                    name: itemName,
                    url: itemImage,
                    quantityOwned,
                    itemUsed: name,
                    amountNeeded: amount,
                },
                assetId,
                assetValue,
            });
        }

        setMergeableItems(itemsToBeCrafted);
    };

    const handlePopOver = (itemName: string) => {
        if (isMobile) {
            setOpenPopOver(openPopOver === itemName ? null : itemName);
        } else {
            setOpenPopOver(null);
        }
    };

    useEffect(() => {
        getItemsToBeCrafted();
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

    return (
        <ContentWrapper>
            <div className={st.headerContent}>
                <h5>{t('item_crafting.subtitle')}</h5>
                <p>{t('item_crafting.how_crafting_text')}</p>
                {isMobile && <p>{t('item_crafting.how_crafting_text_mobile')}</p>}
            </div>

            <div className={st.itemsContainer}>
                <span className={st.youNeed}>{t('item_crafting.you_need')}</span>
                <span className={st.youCraft}>
                    {isMobile ? t('item_crafting.you_craft_mobile') : t('item_crafting.you_craft')}
                </span>
                {mergeableItems?.map(({ prize, item, assetId, assetValue }, ind) => (
                    <div key={`crafting ${prize.name}`} className={st.recipeContainer}>
                        <div className={st.prizeContainer} id={item.itemUsed}>
                            <div className={st.paramsContainer}>
                                <img src={prize.url} alt={prize.name} className={`${st.image} ${st.prizeImage}`} />
                            </div>
                            <span>{t(prize.name)}</span>
                        </div>
                        <div className={st.arrowContainer}>
                            <img src={arrowRight} alt="arrow" className={st.arrow} />
                            <TransactionButton
                                item={recipes[ind]}
                                artefacts={items}
                                prize={prize.name}
                                assetId={assetId}
                                assetValue={assetValue}
                                refetch={refetch}
                                t={t}
                            />
                        </div>
                        <div className={st.itemContainer}>
                            <div className={st.paramsContainer}>
                                <img src={item.url} alt={item.name} className={`${st.image} ${st.itemImage}`} />
                                <span
                                    style={
                                        item.quantityOwned < item.amountNeeded
                                            ? { background: '#cc7373' }
                                            : { background: 'white' }
                                    }
                                    className={st.amount}
                                >
                                    {item.quantityOwned}/{item.amountNeeded}
                                </span>
                            </div>
                            <span>{t(item.name)}</span>
                        </div>
                        <MobilePopOver
                            isOpen={openPopOver === prize.name}
                            toggle={() => handlePopOver(prize.name)}
                            target={item.itemUsed}
                            t={t}
                            item={item}
                            prize={prize.name}
                            buttonData={recipes[ind]}
                            artefacts={items}
                            assetId={assetId}
                            assetValue={assetValue}
                            refetch={refetch}
                        />
                    </div>
                ))}
            </div>
        </ContentWrapper>
    );
};

export default ItemCraftPage;
