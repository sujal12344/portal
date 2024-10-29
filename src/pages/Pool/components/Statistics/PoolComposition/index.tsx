import cn from 'classnames';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { Balance } from '$shared/services/AMM-pool';

import st from './PoolComposition.module.css';

const PoolComposition: FC<{ balances: Balance[] }> = ({ balances }) => {
    const { t } = useTranslation();

    return (
        <div className={`${st.container} pool-item-event`}>
            <div className={st.title}>{t('pool.main.pool_composition.title')}</div>

            <table className={st.table}>
                <thead>
                    <tr>
                        <th className={cn(st.td, st.th)}>{t('pool.main.pool_composition.asset')}</th>
                        <th className={cn(st.td, st.th)}>{t('pool.main.pool_composition.weight')}</th>
                        <th className={cn(st.td, st.th)}>{t('pool.main.pool_composition.balance')}</th>
                        <th className={cn(st.td, st.th)}>{t('pool.main.pool_composition.value')}</th>
                    </tr>
                </thead>
                <tbody className={cn()}>
                    {balances.map((poolItem, index) => (
                        // eslint-disable-next-line react/no-array-index-key
                        <tr key={poolItem.title + index} className={st.listItem}>
                            <td className={st.td}>
                                <img className={st.img} src={poolItem.cover} alt="" />
                                <span className={st.assetName}>{poolItem.title}</span>
                            </td>
                            <td className={cn(st.td, st.weight)}>{poolItem.weight}%</td>
                            <td className={cn(st.td, st.balance)}>{poolItem.balance.toFixed(2)}</td>
                            <td className={cn(st.td, st.value)}>${poolItem.value.toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default PoolComposition;
