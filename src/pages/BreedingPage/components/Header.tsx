import React from 'react';
import { Trans } from 'react-i18next';
import { Link } from 'react-router-dom';

import useAppConfig from '$/hooks/useAppConfig';
import { ROUTES } from '$/constants';

import st from './header.module.scss';

const Header = (): JSX.Element => {
    const BREEDING_GUIDE_LINK = useAppConfig('GUIDE_LINK', 'BREEDING');

    return (
        <div className={st.contentHeading}>
            <small>
                <Trans i18nKey="breeding.description" />
            </small>
            <div className={st.linkContainer}>
                <a className={st.linkContent} rel="noreferrer noopener" target="_blank" href={BREEDING_GUIDE_LINK}>
                    <Trans i18nKey="guide.breeding" />
                </a>
                <Link
                    className={st.linkContent}
                    to={{
                        pathname: ROUTES.BREEDING_CALCULATOR,
                        state: { isDuck: true },
                    }}
                >
                    <Trans i18nKey="header.breeding_calculator" />
                </Link>
            </div>
        </div>
    );
};

export default Header;
