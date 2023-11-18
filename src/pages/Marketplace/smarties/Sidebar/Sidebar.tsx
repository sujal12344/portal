import { FC, useMemo, useState } from 'react';
import { Route } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { isDevEnv } from '$shared/utils';
import { getItemGroups } from '$shared/domain/items';

import icoSliders from '$/assets/sprite/sliders.svg';
import icoClose from '$/assets/sprite/close.svg';
import { ROUTES } from '$/constants';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Icon from '$/components/common/Icon';
import ExternalLink from '$/components/common/ExternalLink';
import { useMarketplaceOffers } from '$/hooks/marketplace';
import peteService from '$/services/api/pete';

import Rarity from '../Rarity';
import Budget from '../Budget';
import OrderBy from '../OrderBy';
import DealType from '../DealType';
import Strategies from '../Strategies';
import TypeButton from '../TypeButton';
import AdvancedFilters from '../../components/AdvancedFilters';
import CheckboxesSection from '../CheckboxesSection';
import { useFilters } from '../../hooks';
import { EItemTypes } from '../../types';
import {
    ACHIEVEMENTS_ITEMS,
    ARTEFACT_ITEMS,
    BREEDING_ITEMS,
    COLORS_ITEMS,
    GENERATIONS_ITEMS,
    GENES_ITEMS,
    TURTLE_COLORS_ITEMS,
    TURTLE_GENES_ITEMS,
} from './config';
import st from './Sidebar.module.scss';

interface IProps {
    className?: string;
}

const Sidebar: FC<IProps> = ({ className }) => {
    const { t } = useTranslation();

    const { currentParam } = useFilters('itemType');
    const [isOpened, setOpen] = useState(false);

    const { data: { items } = {}, data: { petes } = {} } = useMarketplaceOffers();
    const artefactTypes = useMemo(() => {
        const arrayUniqueByKey = [
            ...new Map([...(items ?? []), ...(petes ?? [])].map((item) => [item.type, item])).values(),
        ];

        return (
            arrayUniqueByKey.map((item) => {
                if (peteService.isPete(item.issuer)) {
                    return {
                        name: item.type,
                        title: t(item.type),
                    };
                }
                return {
                    name: item.name,
                    title: t(item.title),
                };
            }) || ARTEFACT_ITEMS
        );
    }, [items, petes, t]);

    const isItems = [EItemTypes.ITEMS, EItemTypes.STORE].includes(currentParam);
    const itemsGroups = useMemo(
        () =>
            getItemGroups().map((name) => ({
                name,
                title: `marketplace.connection_type.${name.toLowerCase()}`,
            })),
        [],
    );

    const handleClick = useEffectiveCallback(() => setOpen((oldOpen) => !oldOpen));

    return (
        <div className={cn(st.sidebar, { [st.opened]: isOpened }, className)}>
            <div className={st.textContainer}>
                <p>{t('marketplace.description')}</p>

                <ExternalLink href={t('marketplace.trading_chat_link')}>{t('marketplace.trading_chat')}</ExternalLink>
            </div>

            {currentParam !== EItemTypes.STORE && (
                <div className={st.sortingContainer}>
                    <OrderBy
                        arrowClassName={st.sortingArrow}
                        className={st.sorting}
                        dropdownClassName={st.sortingDropdown}
                    />

                    <button type="button" className={st.mobileFiltersBtn} onClick={handleClick}>
                        <Icon item={isOpened ? icoClose : icoSliders} />
                    </button>
                </div>
            )}

            <div className={st.typeButtons}>
                <TypeButton type={EItemTypes.DUCKS} />
                <TypeButton type={EItemTypes.TURTLES} />
                <TypeButton type={EItemTypes.ITEMS} />
                <TypeButton type={EItemTypes.STORE} />
            </div>

            <div className={st.mobileDropdown}>
                {EItemTypes.ITEMS !== currentParam && (
                    <>
                        {currentParam !== EItemTypes.STORE && <Budget className={st.section} />}

                        {isDevEnv() && currentParam !== EItemTypes.TURTLES && (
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
                    <AdvancedFilters className={st.section}>
                        {currentParam !== EItemTypes.TURTLES && <Rarity className={st.section} />}

                        <CheckboxesSection
                            className={st.section}
                            paramName="colors"
                            title={t('marketplace.color')}
                            items={currentParam !== EItemTypes.TURTLES ? COLORS_ITEMS : TURTLE_COLORS_ITEMS}
                        />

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

                        <CheckboxesSection
                            className={st.section}
                            paramName="selectedGenes"
                            title={t('marketplace.has_genes.title')}
                            items={currentParam !== EItemTypes.TURTLES ? GENES_ITEMS : TURTLE_GENES_ITEMS}
                        />

                        {currentParam !== EItemTypes.TURTLES && (
                            <CheckboxesSection
                                className={st.section}
                                paramName="hasAchievements"
                                title={t('marketplace.has_achievements.title')}
                                items={ACHIEVEMENTS_ITEMS}
                            />
                        )}
                    </AdvancedFilters>
                )}
            </div>
        </div>
    );
};

export default Sidebar;
