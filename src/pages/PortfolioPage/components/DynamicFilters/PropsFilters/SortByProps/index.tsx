import { sortItemsDefault, sortItemsDuck, sortItemsDucklings, sortItemsTurtle } from '../utils';
import { useState } from 'react';
import { useLocation } from 'react-router';
import st from '../../DynamicFilters.module.scss';
import cn from 'classnames';
import { useTranslation } from 'react-i18next';

const SortByProps = ({ itemType, updateUrl }: { itemType: string; updateUrl: (params) => void }) => {
    const params = new URLSearchParams(window.location.search);
    const { t } = useTranslation();
    const { search } = useLocation();
    const initialSortedBy = params.get('sortBy') || '';
    const [sortedBy, setSortedBy] = useState(initialSortedBy);
    const SORT_SPLIT_PARAM = '-';

    const selectSortedBy = (item?: string, e?) => {
        const updatedParams = new URLSearchParams(search);
        let sortedByUrl = '';
        const currentParam = updatedParams.get('sortBy');

        if (item) {
            const direction = currentParam?.split(SORT_SPLIT_PARAM)[1] || 'DESC';
            sortedByUrl = `${item}${SORT_SPLIT_PARAM}${direction}`;

            if (sortedByUrl === sortedBy) {
                updatedParams.delete('sortBy');
                setSortedBy('');
                return updateUrl(updatedParams);
            }
        }

        if (currentParam) {
            if (e && e.target.checked) {
                sortedByUrl = `${currentParam.split(SORT_SPLIT_PARAM)[0]}${SORT_SPLIT_PARAM}ASC`;
            } else if (e && !e.target.checked) {
                sortedByUrl = `${currentParam.split(SORT_SPLIT_PARAM)[0]}${SORT_SPLIT_PARAM}DESC`;
            }
        }

        setSortedBy(sortedByUrl);
        updatedParams.set('sortBy', sortedByUrl);
        updateUrl(updatedParams);
    };

    const sortItems = (() => {
        switch (itemType) {
            case 'ducks':
                return sortItemsDuck;
            case 'turtles':
                return sortItemsTurtle;
            case 'ducklings':
                return sortItemsDucklings;
            case 'items':
            case 'rebirths':
            case 'shake-it':
                return null;
            default:
                return sortItemsDefault;
        }
    })();
    const checkedSortOrder = new RegExp(`sortBy=\\D*${SORT_SPLIT_PARAM}ASC`).test(search);

    if (!sortItems) return null;

    return (
        <div className={st.sortByContainer}>
            <h5 className={st.filterHeaders}>{t('portfolio.filters.sort_by')}:</h5>
            <label htmlFor={st.sortOrderBy} className={cn(st.orderByLabel, { [st.isHidden]: !sortedBy })}>
                <input
                    type="checkbox"
                    id={st.sortOrderBy}
                    onChange={(e) => selectSortedBy(undefined, e)}
                    checked={checkedSortOrder}
                />
                {checkedSortOrder ? t('portfolio.filters.ascending_order') : t('portfolio.filters.descending_order')}
            </label>

            {Object.entries(sortItems).map(([key, value]) => (
                <button
                    type="button"
                    key={key}
                    onClick={() => selectSortedBy(key)}
                    className={cn({ [st.selectedFilter]: search.includes(key) })}
                >
                    {t(value)}
                </button>
            ))}
        </div>
    );
};

export default SortByProps;
