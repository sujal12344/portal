import dayjs from 'dayjs';
import { NavLink } from 'react-router-dom';
import { SyntheticEvent, useCallback, useMemo } from 'react';
import cn from 'classnames';
import { useTranslation, TFunction } from 'react-i18next';

import { ASSETS_BIMAP } from '$shared/domain/constants';
import { roundAmount } from '$shared/domain/amounts';
import DECIMALS from '$shared/domain/decimals';

import Icon from '$/components/common/Icon';
import icoArrowDown from '$/assets/sprite/arrow-down.svg';
import { ROUTES, SHORT_DATE, TIME } from '$/constants';
import getUrl from '$/utils/getUrl';
import { IPaymentLog, IPaymentLogStatus } from '$/services/api/buy-eggs';
import type { TitleProps } from '$/components/common/AccordionSummary';

import ExpectationText from '../features/components/ExpectationText';
import BuyEggAccordionSummary from '../BuyEggAccordionSummary';
import st from './DepositsSummary.module.scss';

interface Props {
    id: string;
    activeId: string;
    deposit: IPaymentLog;
    onClick: (e: SyntheticEvent<any>) => void;
    turnOffRouting?: boolean;
}

const getText = (t: TFunction, timeStart: number, status: IPaymentLogStatus): string | JSX.Element => {
    if (status === IPaymentLogStatus.fundsSent) {
        return <ExpectationText depositTimeStart={timeStart} />;
    }

    if (status === IPaymentLogStatus.moneyArrived) {
        return t('buy_egg.deposits_in_process.status.received');
    }

    return '';
};

const DepositsSummary = ({ id, activeId, deposit, onClick, turnOffRouting }: Props): JSX.Element => {
    const { t } = useTranslation();
    const { timeStart, price, currency, status, receivedAmount } = deposit;
    const cryptoType = ASSETS_BIMAP.getByValue(currency) ?? 'WAVES';

    const titleContent = useMemo(
        () => (
            <>
                <div className={st.content}>
                    <div className={st.createdAt}>
                        {dayjs(timeStart).format(SHORT_DATE)}{' '}
                        <span className={st.createdTime}>{dayjs(timeStart).format(TIME)}</span>
                    </div>

                    <div className={st.main}>
                        <p className={st.crypto}>
                            {roundAmount((receivedAmount ?? price) / DECIMALS[cryptoType], cryptoType)} {cryptoType}
                        </p>

                        <p className={st.expectedAt}>{getText(t, timeStart, status)}</p>
                    </div>
                </div>

                <div className={st.iconWrapper}>
                    <Icon size="small" item={icoArrowDown} className={st.icon} />
                </div>
            </>
        ),
        [cryptoType, price, receivedAmount, status, t, timeStart],
    );

    const getTitleComponent = useCallback(
        ({ id, onClick, titleClassName }: TitleProps) =>
            turnOffRouting ? (
                <button id={id} onClick={onClick} type="button" className={cn(titleClassName, st.link)}>
                    {titleContent}
                </button>
            ) : (
                <NavLink
                    id={id}
                    onClick={onClick}
                    key={timeStart}
                    to={getUrl(ROUTES.BUY_EGG_DEPOSIT, { id: timeStart })}
                    className={cn(titleClassName, st.link)}
                    activeClassName={st.active}
                >
                    {titleContent}
                </NavLink>
            ),
        [timeStart, titleContent, turnOffRouting],
    );

    return (
        <BuyEggAccordionSummary
            id={id}
            activeId={activeId}
            onClick={onClick}
            openClassName={st.active}
            getTitleComponent={getTitleComponent}
        />
    );
};

export default DepositsSummary;
