import { FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Spinner, Table } from 'reactstrap';
import { getAddress } from '../../../../../shared/domain/constants';
import { NODE_URL } from '../../../../../src/constants/urls';
import Button from '$/components/common/Button';
import st from './RankingStatistics.module.css';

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
    const { t } = useTranslation();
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
                console.log('COUPONS_DAPP address:', address);

                if (!address) {
                    throw new Error('COUPONS_DAPP address not found');
                }

                // Using NODE_URL from your URL configuration
                const apiUrl = `${NODE_URL}/addresses/data/${address}?matches=.*(experience).*`;
                console.log('Fetching from:', apiUrl);

                const response = await fetch(apiUrl);
                console.log('API Response status:', response.status);

                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('API Error Response:', errorText);
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }

                const data: ApiResponse[] = await response.json();
                console.log('Raw API response:', data);

                if (!Array.isArray(data)) {
                    throw new Error('Invalid API response format: expected array');
                }

                const formattedData = data
                    .filter((item): item is ApiResponse => {
                        const isValid = item.key && typeof item.value === 'number';
                        if (!isValid) {
                            console.log('Filtered out invalid item:', item);
                        }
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

                console.log('Formatted data:', formattedData);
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
        <div className={st.tableContainer}>
            <h2 className={st.title}>{t('User Experience Ranking')}</h2>

            <div className={st.statsTable}>
                {loading && <Spinner color="dark">Loading...</Spinner>}
                {error && (
                    <div className={st.error} style={{ color: 'red', padding: '1rem' }}>
                        Error loading ranking data: {error}
                    </div>
                )}
                {!loading && !error && rankingData.length === 0 && (
                    <div className={st.noData}>{t('No ranking data available')}</div>
                )}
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
                                    <td className={st.tdOverflow}>{user.address}</td>
                                    <td className={st.tdCenter}>{user.experience}</td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </div>

            {rankingData.length > 0 && (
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
            )}
        </div>
    );
};

export default Ranking;
