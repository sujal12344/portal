import { capitalize } from '$shared/utils';
import { TFunction } from 'react-i18next';
import { Location } from 'react-router';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';

export const filterByDatePeriod = (item: { allTime; lastMonth; last24h }) => {
    const query = new URLSearchParams(location.search);
    const byTime = query.get('time') || 'allTime';
    const timePeriod = {
        allTime: item.allTime,
        lastMonth: item.lastMonth,
        last24h: item.last24h,
    };
    const filteredData = timePeriod[byTime];
    return filteredData;
};

export const filterBySearchTerm = (item: Array<{ [key: string]: string | number }>) => {
    const query = new URLSearchParams(location.search);
    const searchTerm = query.get('search') || '';
    const searchTermLower = searchTerm.toLowerCase();
    const filteredData = item.filter((obj) => {
        return Object.values(obj).some((value) => {
            if (typeof value === 'string') {
                const formattedKey = formatDappTitle(value).toLowerCase();
                return formattedKey.includes(searchTermLower);
            } else if (typeof value === 'number') {
                return String(value).toLowerCase().includes(searchTermLower);
            }
            return false;
        });
    });
    return filteredData;
};
export const filteredAndSortedDapps = (
    data:
        | { [key: string]: string | string[] | number }
        | Record<string, { [key: string]: string | string[] | number }[]>,
    location: Location,
) => {
    const query = new URLSearchParams(location.search);
    const searchTerm = query.get('search') || '';
    const filterBy = query.get('filter') || 'all';
    const sortBy = query.get('sort') || 'name';

    const searchTermLower = searchTerm.toLowerCase();

    let result = Object.entries(data).filter(([key, value]) => {
        const formattedKey = formatDappTitle(key).toLowerCase();
        let formattedValue = '';
        if (typeof value === 'string') {
            formattedValue = value.toLowerCase();
        } else if (Array.isArray(value)) {
            if (value.length > 0 && typeof value[0] === 'object' && 'functionName' in value[0]) {
                formattedValue = value
                    .map((v) => `${v.functionName}`)
                    .join(' ')
                    .toLowerCase();
            } else {
                formattedValue = value.join(' ').toLowerCase();
            }
        }

        return formattedKey.includes(searchTermLower) || formattedValue.includes(searchTermLower);
    });

    if (filterBy !== 'all') {
        result = result.filter(([key]) => {
            const keyLower = key.toLowerCase();
            return keyLower.includes(filterBy.toLowerCase());
        });
    }

    return result.sort((a, b) => {
        if (sortBy === 'name') {
            return formatDappTitle(a[0]).localeCompare(formatDappTitle(b[0]));
        } else if (sortBy === 'amount' && result[0][1].some((item) => 'count' in item)) {
            const aValue = a[1].reduce((acc, item) => acc + item.count, 0);
            const bValue = b[1].reduce((acc, item) => acc + item.count, 0);

            return bValue - aValue;
        } else {
            const aValue = Array.isArray(a[1]) ? a[1][0] : a[1];
            const bValue = Array.isArray(b[1]) ? b[1][0] : b[1];

            return String(aValue).localeCompare(String(bValue));
        }
    });
};

export const formatDappTitle = (title: string) => {
    let newTitle = title.replaceAll('_', ' ').toLowerCase();
    newTitle = newTitle
        .split(' ')
        .map((word) => capitalize(word))
        .join(' ');
    return newTitle;
};

export const timePeriodTitle = (t: TFunction<'translation', undefined>) => {
    const query = new URLSearchParams(location.search);
    const period = query.get('time') || 'allTime';

    switch (period) {
        case 'allTime':
            return t('all_time');
        case 'lastMonth':
            return t('last_month');
        case 'last24h':
            return t('last_24_hours');
    }
};

export const getChartData = () => {
    const isXmasEnabled = useFeatureFlag('XMAS_ENABLED');
    const chartBgColor = isXmasEnabled ? '#2199cd87' : '#1e2637';
    const chartGridColor = isXmasEnabled ? '#004a80' : '#404654';
    const chartPlotBgColor = isXmasEnabled ? 'rgba(33, 153, 205, 0.2)' : 'rgba(64, 70, 84, 0.1)';

    return { chartBgColor, chartGridColor, chartPlotBgColor };
};
