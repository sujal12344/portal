import { Trans } from 'react-i18next';
import Text from '$/components/common/Text';
import TextBlock from '$/pages/OnboardingPage/components/TextBlock';
import st from '../QuestSlide.module.scss';
import useAuth from '$/hooks/useAuth';
import { useBalance } from '$/pages/BalancePage/hooks';
import { useRecoilValue, useSetRecoilState } from 'recoil';
import { onboardingSliderIsLocked, onboardingUsersSkipQuests } from '$/pages/OnboardingPage/state';
import { useEffect, useMemo } from 'react';
import Slides from '$/pages/OnboardingPage/constants';
import useWindowSize from '$/hooks/useWindowSize';
import Button from '$/components/common/Button';
import { useSwiper } from 'swiper/react';

const QuestsIntroduction = () => {
    const { userAddress } = useAuth();
    const { data: wavesBalance } = useBalance('WAVES');
    const skipQuest = useRecoilValue(onboardingUsersSkipQuests);
    const setSlideIsLocked = useSetRecoilState(onboardingSliderIsLocked);
    const { isTablet, isMobile } = useWindowSize();
    const swiper = useSwiper();
    const wavesAmount = wavesBalance?.balance ?? 0;
    let warningText = '';
    if (!userAddress) {
        warningText = 'slides.quests.log_in_warning';
    } else if (wavesAmount < 0.045) {
        warningText = 'controls.need_waves';
    }

    useEffect(() => {
        setSlideIsLocked((prev) => {
            const updatedSlides = new Set(prev);
            if (!skipQuest && (!userAddress || wavesAmount > 0.045)) {
                updatedSlides.delete(Slides.QUESTS_INTRODUCTION);
            } else {
                updatedSlides.add(Slides.QUESTS_INTRODUCTION);
            }

            return Array.from(updatedSlides);
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userAddress, wavesAmount]);

    const canStart = useMemo(
        () => !skipQuest && Boolean(userAddress) && wavesAmount >= 0.045,
        [skipQuest, userAddress, wavesAmount],
    );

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
            <br />
            {warningText && (
                <span className={st.invalidText}>
                    <Trans ns="OnboardingPage" i18nKey={warningText} />
                </span>
            )}
            <div className={st.buttonsContainer}>
                {canStart && (
                    <Button onClick={() => swiper.slideTo(Slides.QUEST_1)}>
                        <Trans ns="OnboardingPage" i18nKey="slides.quests.start" defaults="Start quests" />
                    </Button>
                )}
            </div>
            {(isTablet || isMobile) && <br />}
        </TextBlock>
    );
};

export default QuestsIntroduction;
