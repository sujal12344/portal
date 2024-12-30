import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Link } from 'react-router-dom';
import { Spinner } from 'reactstrap';

import Button from '$/components/common/Button';

import st from './StatsPlayersDetails.module.css';
import TableStatsMobile from './components/TableStatsMobile';
import TableStatsPlayer from './components/TableStatsPlayer';
import usePlayersDetails from './hook/usePlayersDetails';

const ITEMS_PER_PAGE = 10;

interface Props {
    lapid: string;
}

const StatsPlayerDetails: FC = () => {
    const { t } = useTranslation();
    const { lapid } = useParams<Props>();
    const data = usePlayersDetails(lapid);
    const { data: playersDetails = [] } = data;
    const [currentPage, setCurrentPage] = useState(1);

    const paginatedPlayersDetails = playersDetails.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE,
    );

    const totalPages = Math.ceil(playersDetails.length / ITEMS_PER_PAGE);

    return (
        <div className={st.tableContainer}>
            <div>
                <Button className={st.buttonComeBack}>
                    <Link to="/statistics/DUCK_WARS" className={st.link}>
                        Overview
                    </Link>
                </Button>
            </div>
            <div>
                <h2 className={st.title}>
                    {t('statistics.wars.players.title')} {lapid}
                </h2>
            </div>
            <div className={st.statsTable}>
                {data.status === 'loading' ? (
                    <Spinner color="dark">Loading...</Spinner>
                ) : (
                    <>
                        <TableStatsPlayer playersDetails={paginatedPlayersDetails} className={st.tableDesktop} />
                        <TableStatsMobile playersDetails={paginatedPlayersDetails} className={st.tableMobile} />
                    </>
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

export default StatsPlayerDetails;
