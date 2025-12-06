import cn from 'classnames';
import { FC, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { getItemGroups } from '$shared/domain/items';

import ExternalLink from '$/components/common/ExternalLink';
import { ROUTES } from '$/constants';
import { useMarketplaceOffers } from '$/hooks/marketplace';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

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

interface IProps {
    className?: string;
}

const icoClose = '/svg/close.svg';
const icoSliders = '/svg/sliders.svg';
const Sidebar: FC<IProps> = ({ className }) => {
    const { t } = useTranslation(['ArtefactsTypes', 'MarketplacePage'], { nsMode: 'fallback' });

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

    const { data: { items } = {} } = useMarketplaceOffers();

    const allItems = useMemo(() => [...(items ?? [])], [items]);
    const artefactTypes = useMemo(() => {
        const uniqueItemsMap = new Map((allItems ?? []).map((item) => [item.name, item]));
        const uniqueItems = [...uniqueItemsMap.values()];
        return uniqueItems.map((item) => ({
            name: item.name,
            title: t(`${item.name.replaceAll('-', '_').toLocaleLowerCase()}.title`),
        }));
    }, [allItems, t]);
    const isItems = [EItemTypes.ITEMS, EItemTypes.STORE].includes(currentParam);
    const itemsGroups = useMemo(
        () =>
            getItemGroups().map((name) => ({
                name,
                title: `connection_type.${name.toLowerCase()}`,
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
                <p>{t('description')}</p>

                <ExternalLink href={t('trading_chat_link')}>{t('trading_chat')}</ExternalLink>
                <br />
                <Link to={ROUTES.MARKETPLACE_STATISTICS} className="xmas-color-white">
                    {t('statistics')}
                </Link>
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

                        {currentParam === EItemTypes.DUCKS && <Strategies className={st.section} />}
                    </>
                )}

                {currentParam !== EItemTypes.STORE && <DealType className={st.section} />}

                {currentParam === EItemTypes.ITEMS && (
                    <CheckboxesSection
                        className={st.section}
                        paramName="artefactTypes"
                        title={t('artefactTypes')}
                        items={artefactTypes}
                    />
                )}

                {currentParam === EItemTypes.STORE && (
                    <CheckboxesSection
                        className={st.section}
                        paramName="cataloguePlacement"
                        title={t('cataloguePlacement')}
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
                                title={t('color')}
                                items={colorsItemsBackground()}
                            />

                            {currentParam !== EItemTypes.MUTANTS && (
                                <>
                                    <CheckboxesSection
                                        className={st.section}
                                        paramName="generations"
                                        title={t('generations')}
                                        items={GENERATIONS_ITEMS}
                                    />

                                    <CheckboxesSection
                                        className={st.section}
                                        paramName="breeding"
                                        title={t('breeding')}
                                        items={BREEDING_ITEMS}
                                    />
                                </>
                            )}

                            <CheckboxesSection
                                className={st.section}
                                paramName="price"
                                title={t('price')}
                                items={PRICE_ITEMS}
                            />

                            <CheckboxesSection
                                className={st.section}
                                paramName="selectedGenes"
                                title={t('has_genes.title')}
                                items={selectGeneTypeAnimal(currentParam)}
                            />

                            {currentParam !== EItemTypes.TURTLES && currentParam !== EItemTypes.MUTANTS && (
                                <CheckboxesSection
                                    className={st.section}
                                    paramName="hasAchievements"
                                    title={t('has_achievements.title')}
                                    items={ACHIEVEMENTS_ITEMS}
                                />
                            )}
                        </AdvancedFilters>

                        <CheckboxesSection
                            className={st.section}
                            paramName="uniqueGenes"
                            title={t('uniqueGenes')}
                            items={uniqueGenes}
                        />
                    </>
                )}
            </div>
        </div>
    );
};

export default Sidebar;
