import { ChangeEvent } from 'react';
import st from '../../Statistics.module.scss';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const StatisticsFilters = ({
    sortOptArr,
    filterOptArr,
    placeholder,
    filterByTimePeriod,
}: {
    sortOptArr?: string[];
    filterOptArr?: string[];
    placeholder?: string;
    filterByTimePeriod?: boolean;
}) => {
    const [searchParams, setSearchParams] = useSearchParams();
    const { t } = useTranslation(['StatisticsPage', 'PortfolioPage'], { nsMode: 'fallback' });

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>, param: string) => {
        const newParams = new URLSearchParams(searchParams);
        if (e.target.value.trim() === '') {
            newParams.delete(param);
        } else {
            newParams.set(param, e.target.value);
        }
        setSearchParams(newParams);
    };

    return (
        <div className={`${st.controlsContainer} xmas-bg-dark`}>
            <input
                type="text"
                placeholder={placeholder || 'Search...'}
                value={searchParams.get('search') || ''}
                onChange={(e) => handleChange(e, 'search')}
                className={`${st.searchInput} input-field-event`}
            />
            <div className={st.selectControls}>
                {filterByTimePeriod && (
                    <select
                        accessKey="time"
                        className={`${st.select} input-field-event`}
                        value={searchParams.get('time') || ''}
                        onChange={(e) => handleChange(e, 'time')}
                    >
                        <option key={'allTime'} value={'allTime'}>
                            {t('all_time')}
                        </option>
                        <option key={'lastMonth'} value={'lastMonth'}>
                            {t('last_month')}
                        </option>
                        <option key={'last24h'} value={'last24h'}>
                            {t('last_24_hours')}
                        </option>
                    </select>
                )}
                {sortOptArr && (
                    <select
                        accessKey="sort"
                        className={`${st.select} input-field-event`}
                        value={searchParams.get('sort') || ''}
                        onChange={(e) => handleChange(e, 'sort')}
                    >
                        {sortOptArr.map((option) => (
                            <option key={option} value={option.toLowerCase()}>
                                {t('filters.sort_by')} {t(`filters.${option}`)}
                            </option>
                        ))}
                    </select>
                )}
                {filterOptArr && (
                    <select
                        accessKey="filter"
                        className={`${st.select} input-field-event`}
                        value={searchParams.get('filter') || 'all'}
                        onChange={(e) => handleChange(e, 'filter')}
                    >
                        <option value="all">{t('filters.all_types')}</option>
                        {filterOptArr.map((option) => (
                            <option key={option} value={option.toLowerCase()}>
                                {t(`filters.${option}`)}
                            </option>
                        ))}
                    </select>
                )}
            </div>
        </div>
    );
};

export default StatisticsFilters;
