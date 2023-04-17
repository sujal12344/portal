import React, { ReactNode } from 'react';
import { Trans } from 'react-i18next';

import st from './SimpleCardsList.module.scss';

interface Props {
    i18nKey: string;
    className: string;
    children: ReactNode;
}

const Card = (props: Props): JSX.Element => {
    const { children, className, i18nKey } = props;

    return (
        <article className={className}>
            <div className={st.cover}>{children}</div>

            <h3 className={st.cardTitle}>
                <Trans i18nKey={`duck_hunt_landing.second_step.cards.${i18nKey}.title`} />
            </h3>
            <span className={st.cardSubtitle}>
                <Trans i18nKey={`duck_hunt_landing.second_step.cards.${i18nKey}.subtitle`} />
            </span>
        </article>
    );
};

export default Card;
