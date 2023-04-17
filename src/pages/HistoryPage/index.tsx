import { FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import cn from 'classnames';

import getWavesExplorerLink from '$/utils/links';
import { apiService } from '$/services/apiService';
import { authService } from '$/services/authentication';
import { IUserPageHistory } from '$/services/api/user-page';
import Preloader from '$/components/common/Preloader';

import HEADER_ITEMS from './config';
import st from './HistoryPage.module.scss';

const HistoryPage: FC = () => {
    const { t } = useTranslation();

    const [history, setHistory] = useState<IUserPageHistory[] | null>(null);

    useEffect(() => {
        apiService.getUserPageHistory(authService.getAccountAddress()).then(setHistory);
    }, []);

    if (!history) {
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

            {history.map(({ id, amount, date, img, token, operation }) => (
                <a
                    key={id}
                    className={st.row}
                    href={getWavesExplorerLink(id)}
                    target="_blank"
                    rel="noreferrer noopener"
                >
                    <div className={st.mobileWrapper}>
                        <div className={st.item}>{amount > 0 ? `+${amount.toFixed(8)}` : amount}</div>

                        <div className={st.item}>
                            <img src={img} className={st.icon} alt={`Token ${token} transaction`} />
                            {token}
                        </div>

                        <div className={cn(st.item, st.operation)}>{operation}</div>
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
