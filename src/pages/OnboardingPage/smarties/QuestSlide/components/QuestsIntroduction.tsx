import { Trans } from 'react-i18next';
import Text from '$/components/common/Text';
import TextBlock from '$/pages/OnboardingPage/components/TextBlock';
import st from '../QuestSlide.module.scss';
import useAuth from '$/hooks/useAuth';
import { useBalance } from '$/pages/BalancePage/hooks';
import { useRecoilValue, useSetRecoilState } from 'recoil';
import { onboardingSliderIsLocked, onboardingUsersSkipQuests } from '$/pages/OnboardingPage/state';
import { useEffect } from 'react';
import Slides from '$/pages/OnboardingPage/constants';
import useWindowSize from '$/hooks/useWindowSize';
import SliderButtons from '$/pages/OnboardingPage/components/SliderControls/SliderButtons';

const QuestsIntroduction = () => {
    const { userAddress } = useAuth();
    const { data: wavesBalance } = useBalance('WAVES');
    const skipQuest = useRecoilValue(onboardingUsersSkipQuests);
    const setSlideIsLocked = useSetRecoilState(onboardingSliderIsLocked);
    const { isTablet, isMobile } = useWindowSize();
    let warningText = '';
    if (!userAddress) {
        warningText = 'slides.quests.log_in_warning';
    } else if (Number(wavesBalance) < 0.045) {
        warningText = 'controls.need_waves';
    }

    useEffect(() => {
        setSlideIsLocked((prev) => {
            const updatedSlides = new Set(prev);
            if (!skipQuest && (!userAddress || !wavesBalance || wavesBalance.balance < 0.045)) {
                updatedSlides.add(Slides.QUESTS_INTRODUCTION);
            } else {
                updatedSlides.delete(Slides.QUESTS_INTRODUCTION);
            }

            return Array.from(updatedSlides);
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userAddress, wavesBalance]);

    return (
        <TextBlock
            title={<Trans ns="OnboardingPage" i18nKey="slides.quests.title" />}
            className={st.introductionTemplate}
        >
            <Text block as="span">
                <Trans ns="OnboardingPage" i18nKey="slides.quests.introduction.text_1" />
            </Text>
            <br />
            <Text block as="span">
                <Trans ns="OnboardingPage" i18nKey="slides.quests.introduction.text_2" values={{ amount: 0.005 * 9 }} />
            </Text>
            <br />
            <Text block as="span">
                <Trans ns="OnboardingPage" i18nKey="slides.quests.introduction.text_3" />
            </Text>
            {isTablet ||
                (isMobile && (
                    <>
                        <br />
                        <span className={st.invalidText}>
                            <Trans ns="OnboardingPage" i18nKey={warningText} />
                        </span>
                        <SliderButtons />
                    </>
                ))}
        </TextBlock>
    );
};

export default QuestsIntroduction;
