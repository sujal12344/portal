import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import { useTranslation } from 'react-i18next';
import { Button } from 'reactstrap';
import st from '../../QuestSlide.module.scss';
import cn from 'classnames';
import Slides from '$/pages/OnboardingPage/constants';

const LoginWarning = () => {
    const { userAddress } = useAuth();
    const { t } = useTranslation('OnboardingPage');

    const handleLogin = () => {
        try {
            sessionStorage.setItem('ONBOARDING_CURRENT_SLIDE', String(Slides.QUESTS_INTRODUCTION));
        } catch {}
        const returnUrl = encodeURIComponent(window.location.pathname + window.location.search + window.location.hash);
        window.location.href = `${ROUTES.LOGIN}?returnUrl=${returnUrl}`;
    };

    return (
        <>
            {!userAddress && (
                <div className={cn(st.yellow, st.logWarning)}>
                    <h4>{t('slides.quests.log_in_warning')}</h4>
                    <Button onClick={handleLogin} className={st.loginBtn}>
                        {t('duck_hunt_landing.login')}
                    </Button>
                </div>
            )}
        </>
    );
};

export default LoginWarning;
