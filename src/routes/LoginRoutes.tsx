import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';

import PageLoader from '$/components/common/PageLoader';
import { ROUTES } from '$/constants';

const lazyLoad = (importFunc) => {
    return lazy(() => {
        return importFunc();
    });
};

const LoginPage = lazyLoad(async () => import('../pages/LoginPage/LoginPage'));

const LoginRoutes = (): JSX.Element => (
    <Suspense fallback={<PageLoader />}>
        <Routes>
            <Route path={ROUTES.LOGIN_SEED} element={<LoginPage />} />
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        </Routes>
    </Suspense>
);

export default LoginRoutes;
