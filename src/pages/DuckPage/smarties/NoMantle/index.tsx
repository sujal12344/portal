import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';

import Title from '$/components/common/Title';

import st from './NoMantle.module.scss';

interface IProps {
    className?: string;
}

const NoMantle: FC<IProps> = () => {
    const { t } = useTranslation();

    return (
        <Title as="p" size="h3" className={st.noMantle}>
            {t('duckpage.wars_tab.no_mantle_text')}
        </Title>
    );
};

export default NoMantle;
