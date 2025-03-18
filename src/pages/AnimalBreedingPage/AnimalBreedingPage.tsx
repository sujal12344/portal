import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { ROUTES } from '$/constants';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import st from './AnimalBreedingPage.module.scss';
import LeftTabContent from './components/LeftTabContent';
import MiddleTabContent from './components/MiddleTabContent';
import { BreedingProvider, ClaimProvider } from './context';

const AnimalBreedingPage = (): JSX.Element => {
    const location = useLocation();
    const navigate = useNavigate();
    const eagleIsEnabled = useFeatureFlag('EAGLE_ENABLED');

    // Check if the current path is the breeding route
    useEffect(() => {
        if (location.pathname === ROUTES.BREEDING) {
            navigate(ROUTES.DUCK_BREEDING, { replace: true });
        }
    }, [location.pathname, navigate]);

    const originalUrl = location.pathname;

    return (
        <div className={st.mainContainer}>
            <BreedingProvider>
                <ClaimProvider>
                    <LeftTabContent url={location.pathname.split('/')[1]} isClassEnabled={eagleIsEnabled} />
                </ClaimProvider>
                <MiddleTabContent />
            </BreedingProvider>
        </div>
    );
};

export default AnimalBreedingPage;
