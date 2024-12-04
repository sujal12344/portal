import { ChangeEvent, FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input, Spinner, Table } from 'reactstrap';

import { Lap } from '$shared/types/warsStats';

import Button from '$/components/common/Button';
import filterBySimilarity from '$/utils/searchLaps';

import useDuckWarsStats from '../../hooks/useDuckWarsStats';
import st from './DuckWarsStatistics.module.css';
import DropdownButton from './components/DropdownButton';

const DuckWarsStatistics: FC = () => {
    const { t } = useTranslation();
    const data = useDuckWarsStats();
    const { data: duckWarsRowData = [] } = data;
    const [rows, setRows] = useState<Lap[] | null>(null);
    const [lapid, setLapid] = useState('');
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setLapid(e.target.value);
    };
    const filterData = () => {
        const lapids = duckWarsRowData.map((row) => row.getId());
        const filteredLaps = filterBySimilarity(lapids, lapid);
        const objectLapsFiltered = duckWarsRowData
            .filter((row) => filteredLaps.some((id) => id === row.getId()))
            .sort((a, b) => {
                return a.startDate < b.startDate ? 1 : -1;
            });
        setRows(objectLapsFiltered);
    };
    const getRows = (): Lap[] =>
        (rows || duckWarsRowData).sort((a, b) => {
            return a.startDate < b.startDate ? 1 : -1;
        });

    const formatDateToUTC = (date: Date): string => {
        const pad = (num: number): string => (num < 10 ? '0' : '') + num;

        const year = date.getUTCFullYear();
        const month = pad(date.getUTCMonth() + 1);
        const day = pad(date.getUTCDate());
        const hours = pad(date.getUTCHours());
        const minutes = pad(date.getUTCMinutes());

        return `${year}-${month}-${day} ${hours}:${minutes}`;
    };

    return (
        <div className={st.tableContainer}>
            <div className={st.searchLap}>
                <Input id="id-row" placeholder="Lap id" bsSize="sm" onChange={handleChange} />
                <Button className={st.searchButton} color="black" onClick={filterData}>
                    <span className="material-symbols-outlined">search</span>
                </Button>
                <Button className={st.searchButton} color="black" onClick={() => setRows(duckWarsRowData)}>
                    <span className="material-symbols-outlined">cached</span>
                </Button>
            </div>
            <div className={st.statsTable}>
                {data.status === 'loading' ? (
                    <Spinner color="dark">Loading...</Spinner>
                ) : (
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
                            {getRows().map((row, i) => (
                                <tr key={`${row.getId()}-${i + 1}-${new Date().getDate()}`}>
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
        </div>
    );
};

export default DuckWarsStatistics;
