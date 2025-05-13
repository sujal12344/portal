import { FC, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Spinner, Table } from 'reactstrap';

import useDuckWarsStats from '../../hooks/useDuckWarsStats';

import st from '../../Statistics.module.scss';

import DropdownButton from './components/DropdownButton';
import Calendar from './components/Calendar';
import Pagination from '../Pagination';

const ITEMS_PER_PAGE = 10;

const DuckWarsStatistics: FC = () => {
    const { t } = useTranslation();
    const data = useDuckWarsStats();
    const { data: duckWarsRowData = [] } = data;
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [showCalendar, setShowCalendar] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    const filteredRows = useMemo(() => {
        return duckWarsRowData
            .filter((row) => {
                const matchesSearch = row.getId().toLowerCase().includes(searchTerm.toLowerCase());
                const matchesDate = selectedDate
                    ? new Date(row.startDate).toDateString() === selectedDate.toDateString() ||
                      new Date(row.endDate).toDateString() === selectedDate.toDateString()
                    : true;
                return matchesSearch && matchesDate;
            })
            .sort((a, b) => {
                return a.startDate < b.startDate ? 1 : -1;
            });
    }, [duckWarsRowData, searchTerm, selectedDate]);

    const formatDateToUTC = (date: Date): string => {
        const pad = (num: number): string => (num < 10 ? '0' : '') + num;

        const year = date.getUTCFullYear();
        const month = pad(date.getUTCMonth() + 1);
        const day = pad(date.getUTCDate());
        const hours = pad(date.getUTCHours());
        const minutes = pad(date.getUTCMinutes());

        return `${year}-${month}-${day} ${hours}:${minutes}`;
    };

    const paginatedRows = filteredRows.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    const totalPages = Math.ceil(filteredRows.length / ITEMS_PER_PAGE);

    const handleDateSelect = (date: Date) => {
        setSelectedDate(date);
        setCurrentPage(1);
    };

    const handleClearFilters = () => {
        setSearchTerm('');
        setSelectedDate(null);
        setCurrentPage(1);
    };

    return (
        <div className={st.container}>
            <div className={st.controlsContainer}>
                <input
                    type="text"
                    className={st.searchInput}
                    placeholder={t('Lap ID')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <div className="d-flex align-items-center">
                    <button className={st.calendarButton} onClick={() => setShowCalendar(true)} type="button">
                        {selectedDate ? formatDateToUTC(selectedDate) : t('Select Date')}
                    </button>
                    <button className={st.clearButton} onClick={handleClearFilters} type="button">
                        {t('Clear Filters')}
                    </button>
                </div>
            </div>
            {showCalendar && (
                <Calendar
                    onSelect={(date) => {
                        handleDateSelect(date);
                        setShowCalendar(false);
                    }}
                    onClose={() => setShowCalendar(false)}
                    selectedDate={selectedDate}
                />
            )}
            <div className={st.table}>
                {data.status === 'loading' && <Spinner color="dark">{t('common.loading')}...</Spinner>}
                {data.status !== 'loading' && filteredRows.length === 0 && (
                    <div className={st.noData}>{t('No data available')}</div>
                )}
                {data.status !== 'loading' && filteredRows.length > 0 && (
                    <Table bordered responsive hover variant="dark">
                        <thead className="sticky-header">
                            <tr>
                                <th className={st.tdCenter}>{t('statistics.wars.start_date')}</th>
                                <th className={st.tdCenter}>{t('statistics.wars.end_date')}</th>
                                <th className={st.tdCenter}>{t('statistics.wars.lap_id')}</th>
                                <th className={st.tdCenter}>{t('statistics.wars.actions')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedRows.map((row, i) => (
                                <tr
                                    key={`${row.getId()}-${i + 1}-${new Date().getDate()}`}
                                    className="statistics-wars-table-row-event"
                                >
                                    <td className={st.tdOverflowDate}>{formatDateToUTC(new Date(row.startDate))}</td>
                                    <td className={st.tdOverflowDate}>{formatDateToUTC(new Date(row.endDate))}</td>
                                    <td className={st.tdOverflow}>{row.getId()}</td>
                                    <td className={st.tdCenter}>
                                        <DropdownButton lapid={row.getId()} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </div>
            <Pagination currentPage={currentPage} totalPages={totalPages} setCurrentPage={setCurrentPage} />
        </div>
    );
};

export default DuckWarsStatistics;
