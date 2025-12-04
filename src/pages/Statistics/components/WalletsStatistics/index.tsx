import { useTranslation } from 'react-i18next';

import useOwnerData from '../../hooks/useOwnerData';

import TotalItem from '../TotalItem';
import st from '../../Statistics.module.scss';

const WalletsStatistics = (): JSX.Element => {
    const { t } = useTranslation('StatisticsPage');
    const { data: owners } = useOwnerData();

    return (
        <div className={st.container}>
            <h2 className={st.label}>{t('all_time')}</h2>
            <div className={`${st.totals} xmas-bg-dark`}>
                <TotalItem
                    title={t('wallets.users_with_nft')}
                    value={String(owners?.ownersAmount ? owners.ownersAmount : 0)}
                />
            </div>
        </div>
    );
};

export default WalletsStatistics;
