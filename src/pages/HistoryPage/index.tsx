import cn from 'classnames';
import dayjs from 'dayjs';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import Preloader from '$/components/common/Preloader';
import getWavesExplorerLink from '$/utils/links';

import HEADER_ITEMS from './config';
import st from './HistoryPage.module.scss';
import useAuth from '$/hooks/useAuth';
import useUserPageHistory from './hooks/useUserPageHistory';

const HistoryPage: FC = () => {
    const { t } = useTranslation('HistoryPage');

    const { userAddress } = useAuth();
    const { data: history = [], isFetched } = useUserPageHistory(userAddress);

    if (!isFetched) {
        return <Preloader isFullSize />;
    }

    return (
        <div className={st.container}>
            <ul className={st.header}>
                {HEADER_ITEMS.map((key, index) => (
                    <li key={key} className={cn(st.item, { [st.operation]: index === 2 })}>
                        {t(key)}
                    </li>
                ))}
            </ul>

            {history.map(({ id, date, operation, balance }) => (
                <a
                    key={id}
                    className={st.row}
                    href={getWavesExplorerLink(id)}
                    target="_blank"
                    rel="noreferrer noopener"
                >
                    <div className={st.mobileWrapper}>
                        <div className={st.balanceWrapper}>
                            {balance.map(({ amount, token }) => (
                                <div className={st.balanceItem}>
                                    <span className={st.item}>{amount > 0 ? `+${amount.toFixed(8)}` : amount}</span>

                                    <div className={st.item}>
                                        <img
                                            src={`currencies/${token.toLowerCase()}${token === 'PUZZLE' ? '.png' : '.svg'}`}
                                            className={cn(st.icon, { [st.bigIcon]: token === 'PETE' })}
                                            alt={`Token ${token} transaction`}
                                        />
                                        <span>{token}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className={cn(st.item, st.operation)}>{t(operation)}</div>
                    </div>

                    <div className={cn(st.item, st.dateCell)}>
                        {dayjs(new Date(date)).format('HH:mm')}

                        <span className={st.date}>{dayjs(new Date(date)).format('DD MMM, YY')}</span>
                    </div>
                </a>
            ))}
        </div>
    );
};

export default HistoryPage;
