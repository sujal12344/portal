import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import { useTranslation } from 'react-i18next';
import { Button } from 'reactstrap';
import st from '../../QuestSlide.module.scss';
import cn from 'classnames';

const LoginWarning = () => {
    const { userAddress } = useAuth();
    const { t } = useTranslation('OnboardingPage');

    return (
        <>
            {!userAddress && (
                <div className={cn(st.yellow, st.logWarning)}>
                    <h4>{t('slides.quests.log_in_warning')}</h4>
                    <Button href={ROUTES.LOGIN} className={st.loginBtn}>
                        {t('duck_hunt_landing.login')}
                    </Button>
                </div>
            )}
        </>
    );
};

export default LoginWarning;
