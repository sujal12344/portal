import { FC } from 'react';
import { useParams } from 'react-router';
import { Link } from 'react-router-dom';
import { Spinner } from 'reactstrap';

import { LapItem, ObjLapItem } from '$shared/types/warsStats';

import Button from '$/components/common/Button';

import st from './StatisticsStatsDetails.module.css';
import TableDesktop from './components/TableDesktop';
import TableMobile from './components/TableMobile';
import TotalItemsDesktop from './components/TotalItemsDesktop';
import TotalItemsMobile from './components/TotalItemsMobile';
import useStatsDetails from './hook/useStatsDetails';

interface Props {
    lapid: string;
    id?: string;
    [key: string]: string | undefined;
}

const StatisticsStatsDetails: FC = () => {
    const { lapid } = useParams<{ lapid: string }>();
    const data = useStatsDetails(lapid || '');
    const { data: lapDetails } = data;
    const farmsStats = lapDetails ? lapDetails.farmsStats : null;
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

    return (
        <div className={st.tableContainer}>
            <Button className={st.buttonComeBack}>
                <Link to="/statistics/DUCK_WARS" className={st.link}>
                    Overview
                </Link>
            </Button>
            <TotalItemsDesktop lapid={lapid || ''} lapDetails={lapDetails} className={st.totalItemDesktop} />
            <TotalItemsMobile lapid={lapid || ''} lapDetails={lapDetails} className={st.totalItemMobile} />
            <div className={st.statsTable}>
                {data.status === 'loading' ? (
                    <Spinner color="dark">Loading...</Spinner>
                ) : (
                    <>
                        <TableDesktop listFarmStats={listFarmStats} className={st.tableDesktop} />
                        <TableMobile listFarmStats={listFarmStats} className={st.tableMobile} />
                    </>
                )}
            </div>
        </div>
    );
};

export default StatisticsStatsDetails;
