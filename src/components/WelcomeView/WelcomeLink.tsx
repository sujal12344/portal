import React from 'react';
import { useTranslation } from 'react-i18next';

import Button, { ButtonColor } from '$/components/common/Button';

import st from './WelcomeView.module.scss';

interface Props {
    href: string;
    title: string;
    icon: string;
    color?: ButtonColor;
    external?: boolean;
}

const WelcomeLink = ({ title, color, icon, href, external }: Props): JSX.Element => {
    const { t } = useTranslation();

    return (
        <Button
            fluid
            external={external}
            href={href}
            className={st.link}
            size="biggest"
            type="icon-rounded"
            color={color}
            startIcon={<img src={icon} alt={t(title)} />}
        >
            {t(title)}
        </Button>
    );
};

export default WelcomeLink;
