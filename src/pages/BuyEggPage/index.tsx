import { SyntheticEvent, useCallback, useMemo, useState, VFC } from 'react';
import { useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useRecoilState } from 'recoil';

import AccordionContainer from '$/components/common/AccordionContainer';
import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import { useActiveDepositsList } from '$/hooks/deposits/useDepositsList';

import { getDetails, getSummaries } from './config';
import { useWaitForFillingBalance } from './features/hooks';
import cryptoTabInitialValueAtom from './state';

interface Props {
    turnOffRouting?: boolean;
    isHuntDuck?: boolean;
    onFillingDeposit?: () => void;
}

const BuyEggPage: VFC<Props> = ({ turnOffRouting, isHuntDuck, onFillingDeposit }) => {
    useWaitForFillingBalance(onFillingDeposit);

    const { needAuth } = useAuth();
    const { t } = useTranslation();
    const { pathname } = useLocation();
    const { data: deposits = [] } = useActiveDepositsList();
    const [cryptoTabInitialValue, setTabInitialValue] = useRecoilState(cryptoTabInitialValueAtom);
    const [activeId, setActiveId] = useState(turnOffRouting ? ROUTES.BUY_EGG : pathname);

    const handleClick = useCallback(
        ({ currentTarget: { id } }: SyntheticEvent<HTMLElement>) => {
            setActiveId(id);
            setTabInitialValue(undefined);
        },
        [setTabInitialValue],
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ) as any;

    const summaries = useMemo(
        () => getSummaries(t, activeId, deposits, handleClick, turnOffRouting),
        [t, activeId, deposits, handleClick, turnOffRouting],
    );

    const details = useMemo(
        () => getDetails(deposits, setActiveId, turnOffRouting, cryptoTabInitialValue, isHuntDuck),
        [cryptoTabInitialValue, deposits, turnOffRouting, isHuntDuck],
    );

    if (needAuth()) {
        return null;
    }

    return <AccordionContainer activeId={activeId} summaries={summaries} details={details} />;
};

export default BuyEggPage;
