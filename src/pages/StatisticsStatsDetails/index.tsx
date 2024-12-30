import { FC, useState } from 'react';
import { useParams } from 'react-router';
import { Link } from 'react-router-dom';
import { Spinner, Table } from 'reactstrap';
import cn from 'classnames';

import { LapItem, ObjLapItem } from '$shared/types/warsStats';

import Button from '$/components/common/Button';

import st from './StatisticsStatsDetails.module.css';
import TotalItemsDesktop from './components/TotalItemsDesktop';
import TotalItemsMobile from './components/TotalItemsMobile';
import useStatsDetails from './hook/useStatsDetails';

const ITEMS_PER_PAGE = 10;

const truncateId = (id: string, maxLength: number = 10): string => {
    if (id.length <= maxLength) return id;
    const start = id.slice(0, maxLength / 2);
    const end = id.slice(-maxLength / 2);
    return `${start}...${end}`;
};

// Update the Props type to include fullValue
type Props = {
    title: string;
    value: string;
    fullValue?: string;
    className?: string;
};

// Update the TotalItem component to use the fullValue
const TotalItem: FC<Props> = ({ title, value, fullValue, className }) => (
    <div className={cn(st.container, className)}>
        <div className={st.title}>{title}</div>
        <div className={st.value} title={fullValue || value}>
            {value}
        </div>
    </div>
);

interface StatsDetailsProps {
    lapid: string;
}

const StatisticsStatsDetails: FC<StatsDetailsProps> = () => {
    const { lapid } = useParams<StatsDetailsProps>();
    const data = useStatsDetails(lapid);
    const { data: lapDetails } = data;
    const farmsStats = lapDetails ? lapDetails.farmsStats : null;
    const [currentPage, setCurrentPage] = useState(1);

    const formatFarmStats = (farmsStats: Record<string, LapItem> | null | undefined): ObjLapItem[] => {
        if (!farmsStats) return [];
        return Object.keys(farmsStats)
            .filter((id) => id !== 'null')
            .map((id) => ({
                id,
                stats: farmsStats[id],
            }));
    };

    const listFarmStats = formatFarmStats(farmsStats);

    const paginatedFarmStats = listFarmStats.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    const totalPages = Math.ceil(listFarmStats.length / ITEMS_PER_PAGE);

    return (
        <div className={st.tableContainer}>
            <Button className={st.buttonComeBack}>
                <Link to="/statistics/DUCK_WARS" className={st.link}>
                    Overview
                </Link>
            </Button>
            <TotalItemsDesktop lapid={lapid} lapDetails={lapDetails} className={st.totalItemDesktop} />
            <TotalItemsMobile lapid={lapid} lapDetails={lapDetails} className={st.totalItemMobile} />
            <div className={st.statsTable}>
                {data.status === 'loading' ? (
                    <Spinner color="dark">Loading...</Spinner>
                ) : (
                    <Table bordered responsive hover variant="dark">
                        <thead>
                            <tr>
                                <th>Farm</th>
                                <th>Ducks count</th>
                                <th>Players</th>
                                <th>Earned</th>
                                <th>Position</th>
                                <th>Name</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedFarmStats.length > 0 ? (
                                paginatedFarmStats.map((item) => (
                                    <tr key={item.id}>
                                        <td title={item.id}>{truncateId(item.id)}</td>
                                        <td>{item.stats.ducksCount}</td>
                                        <td>{item.stats.players}</td>
                                        <td>{item.stats.earned}</td>
                                        <td>{item.stats.position}</td>
                                        <td>{item.stats.name}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6}>No data available</td>
                                </tr>
                            )}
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
                <span className={st.paginationText}>{`Page ${currentPage} of ${totalPages}`}</span>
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

export default StatisticsStatsDetails;
