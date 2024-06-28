import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Table } from 'reactstrap';

import { ObjLapItem } from '$shared/types/warsStats';

import st from '../../StatisticsStatsDetails.module.css';
import DropdownTd from '../DropdownTd';

interface IProps {
    listFarmStats: ObjLapItem[];
    className?: string;
}
const TableMobile: FC<IProps> = ({ listFarmStats, className }) => {
    const { t } = useTranslation();
    const getFistPart = (value: string | undefined, max = 5): string => {
        if (!value) return '';
        if (value.length < max) return value;
        const splitedValue = value.substring(0, max);
        return `${splitedValue}...`;
    };
    return (
        <div className={className || ''}>
            <Table bordered hover variant="dark">
                <thead>
                    <tr>
                        <th>{t('statistics.wars.details.farm')}</th>
                        <th>{t('statistics.wars.details.ducks_count')}</th>
                        <th>{t('statistics.wars.details.players')}</th>
                        <th>{t('statistics.wars.details.earned')}</th>
                        <th>{t('statistics.wars.details.name')}</th>
                    </tr>
                </thead>
                <tbody>
                    {listFarmStats.length > 0 ? (
                        listFarmStats.map((row, i) => (
                            <tr key={`${i + 1}-${row.id}`}>
                                <td>
                                    <DropdownTd title={getFistPart(row.id, 3)} value={row.id} />
                                </td>
                                <td>{row.stats.ducksCount}</td>
                                <td>{row.stats.players}</td>
                                <td>
                                    {row.stats.earned ? (
                                        <DropdownTd
                                            title={getFistPart(`${row.stats.earned}`)}
                                            value={`${row.stats.earned}`}
                                        />
                                    ) : (
                                        ''
                                    )}
                                </td>
                                <td>{row.stats.name}</td>
                            </tr>
                        ))
                    ) : (
                        <tr className={st.noData}>
                            <td colSpan={6}>{t('statistics.wars.details.no_data_available')}</td>
                        </tr>
                    )}
                </tbody>
            </Table>
        </div>
    );
};

export default TableMobile;
