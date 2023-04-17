import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import { Trans } from 'react-i18next';

import ROUTES from '$/constants/routes';

import Logo from '../Logo';
import st from './HeaderNotAuthorized.module.scss';

const HeaderNotAuthorized: FC = () => (
    <div className={st.headerNotAuthorized}>
        <Logo className={st.logo} />

        <Link to={ROUTES.MARKETPLACE_OFFERS} className={st.link}>
            <Trans i18nKey="header.marketplace" />
        </Link>
    </div>
);

export default HeaderNotAuthorized;
