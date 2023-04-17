import React, { FC } from 'react';

import useWindowSize from '$/hooks/useWindowSize';
import Title from '$/components/common/Title';

import { useMetrics, useReplaceURL, usePageTitle } from './hooks';
import HeaderActions from '../HeaderActions';
import st from './Header.module.scss';

interface IProps {
    isLoginPage?: boolean;
}

const Header: FC<IProps> = () => {
    const title = usePageTitle();
    const { isTablet } = useWindowSize();

    useReplaceURL();
    useMetrics();

    return (
        <header className={st.header}>
            {title && (
                <Title className={st.title} size={isTablet ? 'h2' : 'h1'}>
                    {title}
                </Title>
            )}

            {!isTablet && <HeaderActions className={st.actions} />}
        </header>
    );
};

export default Header;
