import React, { lazy, Suspense } from 'react';
import { Route, Switch } from 'react-router-dom';

import { ROUTES } from '$/constants';
import PageLoader from '$/components/common/PageLoader';
import BasePage from '$/components/layout/BasePage';

const LoginPage = lazy(() => import('../pages/LoginPage'));

const LoginRoutes = (): JSX.Element => (
    <BasePage>
        <Suspense fallback={<PageLoader />}>
            <Switch>
                <Route path={ROUTES.LOGIN_SEED} component={LoginPage} />
                <Route path={ROUTES.LOGIN} component={LoginPage} />
            </Switch>
        </Suspense>
    </BasePage>
);

export default LoginRoutes;
