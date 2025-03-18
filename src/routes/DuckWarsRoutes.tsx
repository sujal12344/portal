import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';

import PageLoader from '$/components/common/PageLoader';
import DuckWarsBase from '$/components/layout/DuckWarsBase';

const ChooseCollectiveFarmPage = lazy(
    async () => import('../components/old-pages/Wars2/ChooseCollectiveFarmNew/ChooseCollectiveFarm'),
);

const DuckWarsRoutes = (): JSX.Element => (
    <DuckWarsBase>
        <Suspense fallback={<PageLoader />}>
            <Routes>
                <Route path="/w2/promo/fight/farms" element={<ChooseCollectiveFarmPage />} />
                <Route path="/w2/choose-collective-farm" element={<ChooseCollectiveFarmPage />} />
            </Routes>
        </Suspense>
    </DuckWarsBase>
);

export default DuckWarsRoutes;
