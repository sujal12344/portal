import { Route, Routes } from 'react-router-dom';

import ROUTES from '$/constants/routes';
import MainLandingPage from '$/pages/LandingMain';

const LandingRoutes = (): JSX.Element | null => (
    <Routes>
        <Route path={ROUTES.LANDING} element={<MainLandingPage />} />
    </Routes>
);

export default LandingRoutes;
