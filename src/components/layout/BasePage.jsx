import React from 'react';
import { useLocation } from 'react-router-dom';
import cn from 'classnames';

import { ROUTES } from '$/constants';

const BasePage = ({ children }) => {
    const { pathname } = useLocation();

    const isLoginPage = pathname === ROUTES.LOGIN;

    return (
        <div className={cn('wrapper login-page', { 'email-url': isLoginPage, 'seed-url': !isLoginPage })}>
            {children}
        </div>
    );
};

export const EmptyPage = ({ children }) => <div className="wrapper">{children}</div>;

export default BasePage;
