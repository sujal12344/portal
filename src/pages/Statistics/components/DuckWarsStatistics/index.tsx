import { FC, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Spinner, Table } from 'reactstrap';

import { Lap } from '$shared/types/warsStats';

import Button from '$/components/common/Button';

import useDuckWarsStats from '../../hooks/useDuckWarsStats';
import st from './DuckWarsStatistics.module.scss';
import DropdownButton from './components/DropdownButton';
import Calendar from './components/Calendar';

const ITEMS_PER_PAGE = 10;

const DuckWarsStatistics: FC = () => {
    const { t } = useTranslation();
    const data = useDuckWarsStats();
    const { data: duckWarsRowData = [] } = data;
    const [rows, setRows] = useState<Lap[] | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [showCalendar, setShowCalendar] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    const filteredRows = useMemo(() => {
        return (rows || duckWarsRowData)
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
    }, [rows, duckWarsRowData, searchTerm, selectedDate]);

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
        <div className={st.tableContainer}>
            <div className={st.searchLap}>
                <input
                    type="text"
                    className={st.searchInput}
                    placeholder={t('Lap ID')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <div>
                    <Button className={st.calendarButton} onClick={() => setShowCalendar(true)}>
                        {selectedDate ? formatDateToUTC(selectedDate) : t('Select Date')}
                    </Button>
                    <Button className={st.clearButton} onClick={handleClearFilters}>
                        {t('Clear Filters')}
                    </Button>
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
            <div className={st.statsTable}>
                {data.status === 'loading' && <Spinner color="dark">Loading...</Spinner>}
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
            <div className={st.pagination}>
                <Button
                    className={st.pageButton}
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                >
                    Previous
                </Button>
                <span>{`Page ${currentPage} of ${totalPages}`}</span>
                <Button
                    className={st.pageButton}
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                >
                    Next
                </Button>
            </div>
        </div>
    );
};

export default DuckWarsStatistics;
