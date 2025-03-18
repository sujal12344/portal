import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Link } from 'react-router-dom';
import { Spinner } from 'reactstrap';

import Button from '$/components/common/Button';

import st from './StatsPlayersDetails.module.css';
import TableStatsMobile from './components/TableStatsMobile';
import TableStatsPlayer from './components/TableStatsPlayer';
import usePlayersDetails from './hook/usePlayersDetails';

interface Props {
    lapid: string;
    id?: string;
    [key: string]: string | undefined;
}

const StatsPlayerDetails: FC = () => {
    const { t } = useTranslation();
    const { lapid } = useParams<Props>();
    const data = usePlayersDetails(lapid || '');
    const { data: playersDetails = [] } = data;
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
                        <TableStatsPlayer playersDetails={playersDetails} className={st.tableDesktop} />
                        <TableStatsMobile playersDetails={playersDetails} className={st.tableMobile} />
                    </>
                )}
            </div>
        </div>
    );
};

export default StatsPlayerDetails;
