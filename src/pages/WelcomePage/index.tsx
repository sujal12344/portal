import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router-dom';

import WelcomeView from '$/components/WelcomeView';
import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';

const WelcomePage = (): JSX.Element => {
    const { userAddress } = useAuth();
    const { t } = useTranslation();

    if (userAddress) {
        return <Navigate to={ROUTES.LOGIN} />;
    }

    return <WelcomeView title={t('welcome.title')} />;
};

export default WelcomePage;
