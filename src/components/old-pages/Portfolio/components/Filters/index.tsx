import React, { Dispatch, FC, SetStateAction } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { StateInterface } from '$/store/interface';
import Sorting from '$/components/Sorting';
import TabsMenu from '$/components/TabsMenu';
import Dropdown from '$/components/Dropdown';
import { Tabs } from '$/components/old-pages/Portfolio/misc';

import {
    DUCK_TABS,
    DUCKLING_TABS,
    TURTLE_TABS,
    DUCK_STATUS_ITEMS,
    DUCKLING_STATUS_ITEMS,
    getSortItems,
    getTypesItems,
    TURTLE_STATUS_ITEMS,
    getSortItemsTurtles,
    MUTANT_TABS,
    MUTANT_STATUS_ITEMS,
    getSortItemsMutants,
    CANINE_TABS,
    FELINES_TABS,
    CANINE_STATUS_ITEMS,
    FELINES_STATUS_ITEMS,
    REBIRTH_TABS,
    REBIRTHS_ANIMAL_GATES,
} from './config';
import st from './Filters.module.scss';

interface IProps {
    isASC: boolean;
    activeTab: number;
    address: string | null;
    className?: string;
    items: { [index: number]: Array<Record<string, unknown>> };
    orderBy: string;
    setActiveTab: Dispatch<SetStateAction<number>>;
    setOrderBy: Dispatch<SetStateAction<string>>;
}

const getTab = (activeTab: number) => {
    const isDuck = DUCK_TABS.includes(activeTab);
    const isDuckling = DUCKLING_TABS.includes(activeTab);
    const isTurtle = TURTLE_TABS.includes(activeTab);
    const isCanine = CANINE_TABS.includes(activeTab);
    const isFeline = FELINES_TABS.includes(activeTab);
    const isMutant = MUTANT_TABS.includes(activeTab);
    const isRebirth = REBIRTH_TABS.includes(activeTab);
    const patterValues = { isDuck, isDuckling, isTurtle, isCanine, isFeline, isMutant, isRebirth };

    if (isDuck) {
        return { ...patterValues, finalActiveTab: Tabs.AllDucks };
    }
    if (isDuckling) {
        return { ...patterValues, finalActiveTab: Tabs.BabyDucks };
    }
    if (isTurtle) {
        return { ...patterValues, finalActiveTab: Tabs.Turtles };
    }
    if (isCanine) {
        return { ...patterValues, finalActiveTab: Tabs.Canines };
    }
    if (isFeline) {
        return { ...patterValues, finalActiveTab: Tabs.Felines };
    }
    if (isMutant) {
        return { ...patterValues, finalActiveTab: Tabs.Mutants };
    }
    if (isRebirth) {
        return { ...patterValues, finalActiveTab: Tabs.Rebirths };
    }

    return { ...patterValues, finalActiveTab: activeTab };
};

const Filters: FC<IProps> = (props) => {
    const { isASC, activeTab, address, className, items, orderBy, setActiveTab, setOrderBy } = props;

    const { auth } = useSelector((state: StateInterface) => state);
    const { t } = useTranslation();

    const isCurrentUserPage = address === auth.address;

    const { isDuck, isDuckling, isTurtle, isCanine, isFeline, isMutant, isRebirth, finalActiveTab } = getTab(activeTab);

    const handleFilter = useEffectiveCallback(({ currentTarget: { name } }) => setActiveTab(Number(name)));
    const handleSort = useEffectiveCallback(({ currentTarget: { name } }) => setOrderBy(name));

    const rebirthLength = REBIRTH_TABS.map((tab) => items[tab].length === 0);

    return (
        <div className={classNames(st.filters, className)}>
            <TabsMenu
                className={st.tabs}
                items={getTypesItems({ isCurrentUserPage, items, t })}
                current={finalActiveTab}
                onChange={setActiveTab}
            />

            {isDuck && (
                <div className={st.sidebar}>
                    <Dropdown rightSide current={String(activeTab)} items={DUCK_STATUS_ITEMS} onClick={handleFilter} />

                    <Sorting
                        isASC={isASC}
                        rightSide
                        current={orderBy || t('marketplace.order_by.hatch_date')}
                        items={getSortItems({ t })}
                        onClick={handleSort}
                    />
                </div>
            )}

            {isDuckling && (
                <div className={st.sidebar}>
                    <Dropdown
                        rightSide
                        current={String(activeTab)}
                        items={DUCKLING_STATUS_ITEMS}
                        onClick={handleFilter}
                    />
                </div>
            )}

            {isTurtle && (
                <div className={st.sidebar}>
                    <Dropdown
                        rightSide
                        current={String(activeTab)}
                        items={TURTLE_STATUS_ITEMS}
                        onClick={handleFilter}
                    />
                    <Sorting
                        isASC={isASC}
                        rightSide
                        current={orderBy || t('marketplace.order_by.hatch_date')}
                        items={getSortItemsTurtles({ t })}
                        onClick={handleSort}
                    />
                </div>
            )}
            {isMutant && (
                <div className={st.sidebar}>
                    <Dropdown
                        rightSide
                        current={String(activeTab)}
                        items={MUTANT_STATUS_ITEMS}
                        onClick={handleFilter}
                    />
                    <Sorting
                        isASC={isASC}
                        rightSide
                        current={orderBy || t('marketplace.order_by.hatch_date')}
                        items={getSortItemsMutants({ t })}
                        onClick={handleSort}
                    />
                </div>
            )}
            {isCanine && (
                <div className={st.sidebar}>
                    <Dropdown
                        rightSide
                        current={String(activeTab)}
                        items={CANINE_STATUS_ITEMS}
                        onClick={handleFilter}
                    />
                    <Sorting
                        isASC={isASC}
                        rightSide
                        current={orderBy || t('marketplace.order_by.hatch_date')}
                        items={getSortItemsTurtles({ t })}
                        onClick={handleSort}
                    />
                </div>
            )}

            {isFeline && (
                <div className={st.sidebar}>
                    <Dropdown
                        rightSide
                        current={String(activeTab)}
                        items={FELINES_STATUS_ITEMS}
                        onClick={handleFilter}
                    />

                    <Sorting
                        isASC={isASC}
                        rightSide
                        current={orderBy || t('marketplace.order_by.hatch_date')}
                        items={getSortItemsTurtles({ t })}
                        onClick={handleSort}
                    />
                </div>
            )}

            {isRebirth && (
                <div className={st.sidebar}>
                    <Dropdown
                        rightSide
                        current={String(activeTab)}
                        items={REBIRTHS_ANIMAL_GATES}
                        onClick={handleFilter}
                        hidden={rebirthLength}
                    />
                </div>
            )}
        </div>
    );
};

export default Filters;
