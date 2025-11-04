import { useTranslation } from 'react-i18next';
import { generatePath, Navigate } from 'react-router-dom';

import WelcomeView from '$/components/WelcomeView';
import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';

const WelcomePage = (): JSX.Element => {
    const { userAddress } = useAuth();
    const { t } = useTranslation('translations', { nsMode: 'fallback' });

    if (userAddress) {
        return (
            <Navigate
                to={generatePath(ROUTES.NEW_FARM, {
                    address: userAddress,
                    tab: 'all',
                    page: '1',
                })}
            />
        );
    }
    return <WelcomeView title={t('welcome.title')} />;
};

export default WelcomePage;
