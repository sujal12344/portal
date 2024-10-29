import { FC } from 'react';

import Title from '$/components/common/Title';
import useWindowSize from '$/hooks/useWindowSize';

import HeaderActions from '../HeaderActions';
import st from './Header.module.scss';
import { usePageTitle, useReplaceURL } from './hooks';

interface IProps {
    isLoginPage?: boolean;
}

const Header: FC<IProps> = () => {
    const title = usePageTitle();
    const { isTablet } = useWindowSize();

    useReplaceURL();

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
