import { Redirect, Route, Switch, useRouteMatch } from 'react-router';

import useFeatureFlag from '$/hooks/features/useFeatureFlag';

import LeftTabContent from './components/LeftTabContent';
import st from './AnimalBreedingPage.module.scss';
import MiddleTabContent from './components/MiddleTabContent';
import { BreedingProvider, ClaimProvider } from './context';

const AnimalBreedingPage = (): JSX.Element => {
    const { url } = useRouteMatch();
    const { isEnabled: felineIsEnabled } = useFeatureFlag('FELINES_ENABLED', { withLoading: true });

    return (
        <div className={st.mainContainer}>
            <BreedingProvider>
                <ClaimProvider>
                    <LeftTabContent url={url} felineIsEnabled={felineIsEnabled} />
                </ClaimProvider>
                <MiddleTabContent />
            </BreedingProvider>

            <Switch>
                <Route exact path="/breeding">
                    <Redirect to={`${url}/ducks`} />
                </Route>
                <Route exact path="/breeding/felines">
                    {!felineIsEnabled && <Redirect to={`${url}/ducks`} />}
                </Route>
            </Switch>
        </div>
    );
};

export default AnimalBreedingPage;
