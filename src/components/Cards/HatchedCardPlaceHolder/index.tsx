import React, { FC } from 'react';
import { Trans } from 'react-i18next';
import cn from 'classnames';

import { Card } from '../Card';
import st from './HatchedCard.module.scss';

interface IProps {
    className?: string;
    imgClassName?: string;
}

const HatchedCardPlaceholder: FC<IProps> = ({ className, imgClassName }) => (
    <Card
        isAuth
        className={cn(st.card, className)}
        cover={<img src="/ducks/hatched.svg" alt="Hatched duck" className={cn(st.img, imgClassName)} />}
        footer={{
            disabled: true,
            text: <Trans i18nKey="incubator.claim.claim_btn_empty" />,
            className: st.footer,
            buttonClassName: st.btn,
        }}
    />
);

export default HatchedCardPlaceholder;
