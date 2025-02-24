import { useTranslation } from 'react-i18next';

import TotalItem from '../TotalItem';

import useOwnerData from '../../hooks/useOwnerData';
import st from '../../Statistics.module.scss';

const WalletsStatistics = (): JSX.Element => {
    const { t } = useTranslation();
    const { data: owners } = useOwnerData();

    return (
        <div className={st.container}>
            <h2 className={st.label}>{t('statistics.all_time')}</h2>
            <div className={st.totals}>
                <TotalItem
                    title={t('statistics.wallets.users_with_nft')}
                    value={String(owners?.ownersAmount ? owners.ownersAmount : 0)}
                />
            </div>
        </div>
    );
};

export default WalletsStatistics;
