import { filterItemsDefault } from '../utils';
import cn from 'classnames';
import { useLocation } from 'react-router';
import st from '../../DynamicFilters.module.scss';
import { AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';
import { useTranslation } from 'react-i18next';
import Checkbox from '$/components/common/Checkbox';

const FilterByProps = ({
    itemType,
    updateUrl,
}: {
    itemType: string;
    updateUrl: (params) => void;
}): JSX.Element | null => {
    const { search } = useLocation();
    const { t } = useTranslation('PortfolioPage');
    const animal = singularize(itemType).toUpperCase() as AnimalType;

    const onHandleFilters = (e, filterKey: string) => {
        const updatedParams = new URLSearchParams(search);
        const currentParam = updatedParams.getAll('filterBy');

        if (e.target.checked) {
            if (!currentParam.includes(filterKey)) {
                updatedParams.append('filterBy', filterKey);
            }
        } else {
            const newParams = currentParam.filter((param) => param !== filterKey);
            updatedParams.delete('filterBy');
            newParams.forEach((param) => updatedParams.append('filterBy', param));
        }

        updateUrl(updatedParams);
    };

    if (!Object.values(AnimalType).includes(animal)) return null;

    return (
        <div className={st.filterByContainer}>
            <h5 className={st.filterHeaders}>{t('filters.filter_by')}:</h5>
            {Object.entries(filterItemsDefault).map(([key, value]) => {
                if ((key === 'canBreed' || key === 'sterile') && animal === AnimalType.MUTANTS) return null;
                return (
                    <div key={key}>
                        <Checkbox
                            id={key}
                            onChange={(e) => onHandleFilters(e, key)}
                            checked={search.includes(key)}
                            children={t(value)}
                            className={cn({ [st.selectedFilter]: search.includes(key) })}
                        />
                    </div>
                );
            })}
        </div>
    );
};

export default FilterByProps;
