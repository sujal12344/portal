import { useTranslation } from 'react-i18next';

import TotalItem from '$/pages/StatisticsStatsDetails/components/TotalItem';

import useOwnerData from '../../hooks/useOwnerData';
import st from './WalletsStatistics.module.scss';

const WalletsStatistics = (): JSX.Element => {
    const { t } = useTranslation();
    const { data: owners } = useOwnerData();

    return (
        <div className={st.mainContainer}>
            <h2>{t('statistics.all_time')}</h2>
            <div className={st.dataContainer}>
                <TotalItem
                    title={t('statistics.wallets.users_with_nft')}
                    value={String(owners?.ownersAmount ? owners.ownersAmount : 0)}
                    className={st.container}
                />
            </div>
        </div>
    );
};

export default WalletsStatistics;
