import { SyntheticEvent, useCallback, useMemo, useState, VFC } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { useRecoilState } from 'recoil';

import AccordionContainer from '$/components/common/AccordionContainer';
import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';

import { getDetails, getSummaries } from './config';
import cryptoTabInitialValueAtom from './state';

interface Props {
    turnOffRouting?: boolean;
    isHuntDuck?: boolean;
}

const BuyEggPage: VFC<Props> = ({ turnOffRouting, isHuntDuck }) => {
    const { needAuth } = useAuth();
    const { t } = useTranslation();
    const { pathname } = useLocation();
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
        () => getSummaries(t, activeId, handleClick, turnOffRouting),
        [t, activeId, handleClick, turnOffRouting],
    );

    const details = useMemo(() => getDetails(cryptoTabInitialValue, isHuntDuck), [cryptoTabInitialValue, isHuntDuck]);

    if (needAuth()) {
        return null;
    }

    return <AccordionContainer activeId={activeId} summaries={summaries} details={details} />;
};

export default BuyEggPage;
