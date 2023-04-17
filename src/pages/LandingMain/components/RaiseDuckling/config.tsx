import { ReactNode } from 'react';
import { TFunction } from 'react-i18next';

import eggIcon from '$/assets/svg/egg.svg';
import { formatCurrency } from '$/services/utils';

import st from './RaiseDuckling.module.scss';

const getItems = (t: TFunction, dollarPrice: number): Array<{ title: ReactNode; text: string }> => [
    {
        title: (
            <>
                0.8
                <img className={st.eggIcon} src={eggIcon} alt="egg" />
                &nbsp; {formatCurrency(dollarPrice * 0.8)}
            </>
        ),
        text: t('landing_main.raise_duckling.items.amount.text'),
    },
    {
        title: (
            <>
                4
                <img className={st.eggIcon} src={eggIcon} alt="egg" />
                &nbsp; {formatCurrency(dollarPrice * 4)}
            </>
        ),
        text: t('landing_main.raise_duckling.items.price.text'),
    },
    {
        title: t('landing_main.raise_duckling.items.speed.title'),
        text: t('landing_main.raise_duckling.items.speed.text'),
    },
];

export default getItems;
