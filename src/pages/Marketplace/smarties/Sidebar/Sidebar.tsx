import cn from 'classnames';
import { FC, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Route } from 'react-router-dom';

import { getItemGroups } from '$shared/domain/items';

import icoClose from '$/assets/svg/close.svg';
import icoSliders from '$/assets/svg/sliders.svg';
import ExternalLink from '$/components/common/ExternalLink';
import { ROUTES } from '$/constants';
import { useMarketplaceOffers } from '$/hooks/marketplace';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import peteService from '$/services/api/pete';

import AdvancedFilters from '../../components/AdvancedFilters';
import { useFilters } from '../../hooks';
import { EItemTypes } from '../../types';
import Budget from '../Budget';
import CheckboxesSection from '../CheckboxesSection';
import DealType from '../DealType';
import FarmPower from '../FarmPower';
import OrderBy from '../OrderBy';
import Rarity from '../Rarity';
import Strategies from '../Strategies';
import TypeButton from '../TypeButton';
import st from './Sidebar.module.scss';
import {
    ACHIEVEMENTS_ITEMS,
    ANIMAL_COLORS_ITEMS,
    BREEDING_ITEMS,
    CANINE_GENES_ITEMS,
    COLORS_ITEMS,
    FELINE_GENES_ITEMS,
    GENERATIONS_ITEMS,
    GENES_ITEMS,
    MUTANT_COLORS_ITEMS,
    MUTANT_GENES_ITEMS,
    PRICE_ITEMS,
    TURTLE_COLORS_ITEMS,
    TURTLE_GENES_ITEMS,
    EAGLE_GENES_ITEMS,
} from './config';
import { ICachedMarketplaceItem } from '$shared/types';
import { ICachedMarketplaceItemV2 } from '$shared/types/marketplaces';

interface IProps {
    className?: string;
}

const Sidebar: FC<IProps> = ({ className }) => {
    const { t } = useTranslation();

    const { currentParam } = useFilters('itemType');
    const [isOpened, setOpen] = useState(false);

    const colorsItemsBackground = () => {
        switch (true) {
            case currentParam === EItemTypes.DUCKS:
                return COLORS_ITEMS;
            case currentParam === EItemTypes.TURTLES:
                return TURTLE_COLORS_ITEMS;
            case currentParam === EItemTypes.CANINES:
            case currentParam === EItemTypes.FELINES:
            case currentParam === EItemTypes.EAGLES:
                return ANIMAL_COLORS_ITEMS;
            case currentParam === EItemTypes.MUTANTS:
                return MUTANT_COLORS_ITEMS;
            default:
                return COLORS_ITEMS;
        }
    };

    function isCachedMarketplaceItem(
        item: ICachedMarketplaceItem | ICachedMarketplaceItemV2,
    ): item is ICachedMarketplaceItem {
        return peteService.isPete(item.issuer);
    }

    const { data: { items } = {}, data: { petes } = {} } = useMarketplaceOffers();

    const allItems = useMemo(() => [...(items ?? []), ...(petes ?? [])], [items, petes]);
    const artefactTypes = useMemo(() => {
        const uniqueItemsMap = new Map((allItems ?? []).map((item) => [item.name, item]));
        const uniqueItems = [...uniqueItemsMap.values()];

        return uniqueItems.map((item) => ({
            name: isCachedMarketplaceItem(item) ? item.type : item.name,
            title: isCachedMarketplaceItem(item)
                ? t(item.type)
                : t(`artefacts.types.${item.name.replace('-', '_').toLocaleLowerCase()}.title`),
        }));
    }, [allItems, t]);
    const isItems = [EItemTypes.ITEMS, EItemTypes.STORE].includes(currentParam);
    const itemsGroups = useMemo(
        () =>
            getItemGroups().map((name) => ({
                name,
                title: `marketplace.connection_type.${name.toLowerCase()}`,
            })),
        [],
    );

    const uniqueGenes = useMemo(() => {
        const genes = Array.from({ length: 8 }, (_, i) => ({
            name: String(i + 1),
            title: String(i + 1),
        }));
        return genes;
    }, []);

    const selectGeneTypeAnimal = (elementType: EItemTypes): Array<{ name: string; title: string }> => {
        const conditions = [
            { condition: (e) => e === EItemTypes.TURTLES, handle: TURTLE_GENES_ITEMS },
            { condition: (e) => e === EItemTypes.MUTANTS, handle: MUTANT_GENES_ITEMS },
            { condition: (e) => e === EItemTypes.CANINES, handle: CANINE_GENES_ITEMS },
            { condition: (e) => e === EItemTypes.FELINES, handle: FELINE_GENES_ITEMS },
            { condition: (e) => e === EItemTypes.EAGLES, handle: EAGLE_GENES_ITEMS },
        ];
        const result = conditions.find((element) => element.condition(elementType));
        return result ? result.handle : GENES_ITEMS;
    };

    const handleClick = useEffectiveCallback(() => setOpen((oldOpen) => !oldOpen));
    return (
        <div className={cn(st.sidebar, { [st.opened]: isOpened }, 'marketplace-sidebar-event', className)}>
            <div className={st.textContainer}>
                <p>{t('marketplace.description')}</p>

                <ExternalLink href={t('marketplace.trading_chat_link')}>{t('marketplace.trading_chat')}</ExternalLink>
                <br />
                <Link to={ROUTES.MARKETPLACE_STATISTICS}>{t('marketplace.statistics')}</Link>
            </div>
            {currentParam !== EItemTypes.STORE && (
                <div className={st.sortingContainer}>
                    <OrderBy
                        arrowClassName={st.sortingArrow}
                        className={st.sorting}
                        dropdownClassName={st.sortingDropdown}
                    />

                    <button type="button" className={st.mobileFiltersBtn} onClick={handleClick}>
                        <img
                            src={isOpened ? icoClose : icoSliders}
                            className={isOpened ? st.icoClose : st.icoSliders}
                            alt={isOpened ? 'close filter' : 'open filter'}
                        />
                    </button>
                </div>
            )}

            <div className={st.typeButtons}>
                {Object.entries(EItemTypes).map(({ 0: key, 1: value }) => (
                    <TypeButton key={key} type={value} />
                ))}
            </div>

            <div className={st.mobileDropdown}>
                {EItemTypes.ITEMS !== currentParam && (
                    <>
                        {currentParam !== EItemTypes.STORE && <Budget className={st.section} />}

                        {currentParam === EItemTypes.DUCKS && (
                            <Route path={ROUTES.MARKETPLACE_OFFERS}>
                                <Strategies className={st.section} />
                            </Route>
                        )}
                    </>
                )}

                {currentParam !== EItemTypes.STORE && <DealType className={st.section} />}

                {currentParam === EItemTypes.ITEMS && (
                    <CheckboxesSection
                        className={st.section}
                        paramName="artefactTypes"
                        title={t('marketplace.artefactTypes')}
                        items={artefactTypes}
                    />
                )}

                {currentParam === EItemTypes.STORE && (
                    <CheckboxesSection
                        className={st.section}
                        paramName="cataloguePlacement"
                        title={t('marketplace.cataloguePlacement')}
                        items={itemsGroups}
                    />
                )}

                {!isItems && (
                    <>
                        <AdvancedFilters className={st.section}>
                            {currentParam !== EItemTypes.TURTLES && currentParam !== EItemTypes.MUTANTS && (
                                <Rarity className={st.section} />
                            )}

                            {currentParam === EItemTypes.TURTLES ||
                                (currentParam === EItemTypes.MUTANTS && <FarmPower className={st.section} />)}
                            <CheckboxesSection
                                className={st.section}
                                paramName="colors"
                                title={t('marketplace.color')}
                                items={colorsItemsBackground()}
                            />

                            {currentParam !== EItemTypes.MUTANTS && (
                                <>
                                    <CheckboxesSection
                                        className={st.section}
                                        paramName="generations"
                                        title={t('marketplace.generations')}
                                        items={GENERATIONS_ITEMS}
                                    />

                                    <CheckboxesSection
                                        className={st.section}
                                        paramName="breeding"
                                        title={t('marketplace.breeding')}
                                        items={BREEDING_ITEMS}
                                    />
                                </>
                            )}

                            <CheckboxesSection
                                className={st.section}
                                paramName="price"
                                title={t('marketplace.price')}
                                items={PRICE_ITEMS}
                            />

                            <CheckboxesSection
                                className={st.section}
                                paramName="selectedGenes"
                                title={t('marketplace.has_genes.title')}
                                items={selectGeneTypeAnimal(currentParam)}
                            />

                            {currentParam !== EItemTypes.TURTLES && currentParam !== EItemTypes.MUTANTS && (
                                <CheckboxesSection
                                    className={st.section}
                                    paramName="hasAchievements"
                                    title={t('marketplace.has_achievements.title')}
                                    items={ACHIEVEMENTS_ITEMS}
                                />
                            )}
                        </AdvancedFilters>

                        <CheckboxesSection
                            className={st.section}
                            paramName="uniqueGenes"
                            title={t('marketplace.uniqueGenes')}
                            items={uniqueGenes}
                        />
                    </>
                )}
            </div>
        </div>
    );
};

export default Sidebar;
