import { DEPOSIT_WAVES_URL, ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import { useBalance } from '$/pages/BalancePage/hooks';
import { Trans } from 'react-i18next';
import { Button } from 'reactstrap';
import { useRecoilState, useSetRecoilState } from 'recoil';
import { onboardingSliderIsLocked, onboardingUsersSkipQuests } from '../../state';
import st from './SliderControls.module.scss';
import Slides from '../../constants';

const SliderButtons = () => {
    const { userAddress } = useAuth();
    const { data: wavesBalance } = useBalance('WAVES');
    const [skipQuests, setSkipQuests] = useRecoilState(onboardingUsersSkipQuests);
    const setSlideIsLocked = useSetRecoilState(onboardingSliderIsLocked);

    const handleLoginClick = () => {
        try {
            sessionStorage.setItem('ONBOARDING_CURRENT_SLIDE', String(Slides.QUESTS_INTRODUCTION));
        } catch {}
        const returnUrl = encodeURIComponent(window.location.pathname + window.location.search + window.location.hash);
        window.location.href = `${ROUTES.LOGIN}?returnUrl=${returnUrl}`;
    };

    return (
        <div className={st.buttonsContainer}>
            {!userAddress ? (
                <Button className={st.loginBtn} onClick={handleLoginClick}>
                    <Trans ns="DuckHunt" i18nKey="login" />
                </Button>
            ) : (
                userAddress &&
                (!wavesBalance || wavesBalance.balance < 0.045) && (
                    <button className={st.introductionButton}>
                        <a className={st.smallText} href={DEPOSIT_WAVES_URL} target="_blank" rel="noopener noreferrer">
                            <Trans ns="OnboardingPage" i18nKey="slides.quests.buy_here" />
                        </a>
                    </button>
                )
            )}
            <button
                className={st.introductionButton}
                onClick={() => {
                    setSkipQuests((prev) => !prev);
                    setSlideIsLocked([]);
                }}
            >
                <Trans
                    ns="OnboardingPage"
                    i18nKey={`slides.quests.introduction.buttons.${!skipQuests ? 'ignore_quests' : 'unignore_quests'}`}
                />
            </button>
        </div>
    );
};

export default SliderButtons;
