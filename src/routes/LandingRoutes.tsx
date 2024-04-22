import { Route, Switch } from 'react-router-dom';

import ROUTES from '$/constants/routes';
import MainLandingPage from '$/pages/LandingMain';

const LandingRoutes = (): JSX.Element | null => (
    <Switch>
        <Route path={ROUTES.LANDING} component={MainLandingPage} />
    </Switch>
);

export default LandingRoutes;
