import React, { lazy, Suspense } from 'react';
import { Route, Switch } from 'react-router-dom';

import PageLoader from '$/components/common/PageLoader';
import { EmptyPage } from '$/components/layout/BasePage';

const SpencerX = lazy(() => import('../pages/SuperRarePages/SpencerX/SpencerX'));
const Pokras = lazy(() => import('../pages/SuperRarePages/Pokras/Pokras'));
const Yan = lazy(() => import('../pages/SuperRarePages/Yan/Yan'));
const Maikel = lazy(() => import('../pages/SuperRarePages/Maikel/Maikel'));

const SpecificLandingRoutes = (): JSX.Element => (
    <EmptyPage>
        <Suspense fallback={<PageLoader />}>
            <Switch>
                <Route path="/spencerx" component={SpencerX} />
                <Route path="/pokraslampas" component={Pokras} />
                <Route path="/yan" component={Yan} />
                <Route path="/maikel" component={Maikel} />
            </Switch>
        </Suspense>
    </EmptyPage>
);

export default SpecificLandingRoutes;
