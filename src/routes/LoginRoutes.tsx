import { lazy, Suspense } from 'react';
import { Route, Switch } from 'react-router-dom';

import PageLoader from '$/components/common/PageLoader';
import { ROUTES } from '$/constants';

const LoginPage = lazy(async () => import('../pages/LoginPage'));

const LoginRoutes = (): JSX.Element => (
    <Suspense fallback={<PageLoader />}>
        <Switch>
            <Route path={ROUTES.LOGIN_SEED} component={LoginPage} />
            <Route path={ROUTES.LOGIN} component={LoginPage} />
        </Switch>
    </Suspense>
);

export default LoginRoutes;
