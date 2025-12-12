import { FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Table } from 'reactstrap';
import { getAddress } from '../../../../../shared/domain/constants';
import { NODE_URL } from '../../../../../src/constants/urls';

import st from '../../Statistics.module.scss';
import Pagination from '../Pagination';
import Spinner from '$/components/common/Spinner';

const ITEMS_PER_PAGE = 10;

interface RankingItem {
    address: string;
    experience: number;
    rank: number;
}

interface ApiResponse {
    key: string;
    value: number;
}

const Ranking: FC = () => {
    const { t } = useTranslation(['StatisticsPage', 'translations'], { nsMode: 'fallback' });
    const [rankingData, setRankingData] = useState<RankingItem[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchRanking = async () => {
            setLoading(true);
            setError(null);

            try {
                const address = getAddress('COUPONS_DAPP');

                if (!address) {
                    throw new Error('COUPONS_DAPP address not found');
                }

                // Using NODE_URL from your URL configuration
                const apiUrl = `${NODE_URL}/addresses/data/${address}?matches=.*(experience).*`;

                const response = await fetch(apiUrl);

                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('API Error Response:', errorText);
                }

                const data: ApiResponse[] = await response.json();

                const formattedData = data
                    .filter((item): item is ApiResponse => {
                        const isValid = item.key && typeof item.value === 'number';

                        return !!isValid;
                    })
                    .map((item) => ({
                        address: item.key.replace('_experience', ''),
                        experience: item.value,
                    }))
                    .sort((a, b) => b.experience - a.experience)
                    .map((item, index) => ({
                        ...item,
                        rank: index + 1,
                    }));

                setRankingData(formattedData);
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
                console.error('[ERROR][Ranking]:', errorMessage);
                setError(errorMessage);
            } finally {
                setLoading(false);
            }
        };

        fetchRanking();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [rankingData]);

    const paginatedRows = rankingData.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
    const totalPages = Math.max(1, Math.ceil(rankingData.length / ITEMS_PER_PAGE));

    return (
        <div className={st.container}>
            <h2 className={st.label}>{t('experience_ranking.title')}</h2>

            <div className={`${st.table} ranking-table-event`}>
                {loading && <Spinner>{t('common.loading')}</Spinner>}
                {error && <div className={st.noData}>{t('experience_ranking.error')}</div>}
                {!loading && !error && rankingData.length > 0 && (
                    <Table bordered responsive hover variant="dark">
                        <thead>
                            <tr>
                                <th className={st.tdCenter}>{t('Rank')}</th>
                                <th className={st.tdCenter}>{t('Address')}</th>
                                <th className={st.tdCenter}>{t('Experience')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedRows.map((user) => (
                                <tr key={user.address}>
                                    <td className={st.tdCenter}>{user.rank}</td>
                                    <td className={st.tdCenter}>{user.address}</td>
                                    <td className={st.tdCenter}>{user.experience}</td>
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

export default Ranking;
