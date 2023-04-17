import React, { lazy, Suspense } from 'react';
import { Route, Switch } from 'react-router-dom';

import DuckWarsBase from '$/components/layout/DuckWarsBase';
import PageLoader from '$/components/common/PageLoader';

const ChooseCollectiveFarmPage = lazy(
    () => import('../components/old-pages/Wars2/ChooseCollectiveFarmNew/ChooseCollectiveFarm'),
);

const DuckWarsRoutes = (): JSX.Element => (
    <DuckWarsBase>
        <Suspense fallback={<PageLoader />}>
            <Switch>
                <Route path="/w2/promo/fight/farms" component={ChooseCollectiveFarmPage} />
                <Route path="/w2/choose-collective-farm" component={ChooseCollectiveFarmPage} />
            </Switch>
        </Suspense>
    </DuckWarsBase>
);

export default DuckWarsRoutes;
