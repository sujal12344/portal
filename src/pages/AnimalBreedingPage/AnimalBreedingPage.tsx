import { Redirect, useHistory, useRouteMatch } from 'react-router';

import { ROUTES } from '$/constants';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';

import LeftTabContent from './components/LeftTabContent';
import st from './AnimalBreedingPage.module.scss';
import MiddleTabContent from './components/MiddleTabContent';
import { BreedingProvider, ClaimProvider } from './context';

const AnimalBreedingPage = (): JSX.Element => {
    const { url } = useRouteMatch();
    const { location } = useHistory();
    const mutantIsEnabled = useFeatureFlag('MUTANT_ENABLED');

    if (location.pathname === ROUTES.BREEDING) {
        return <Redirect to={ROUTES.DUCK_BREEDING} />;
    }

    return (
        <div className={st.mainContainer}>
            <BreedingProvider>
                <ClaimProvider>
                    <LeftTabContent url={url} isMutantEnabled={mutantIsEnabled} />
                </ClaimProvider>
                <MiddleTabContent />
            </BreedingProvider>
        </div>
    );
};

export default AnimalBreedingPage;
