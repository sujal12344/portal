import BuyDucklingCard from './BuyDucklingCard';
import st from '../QuestSlide.module.scss';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import TwoPartsTemplate from '$/pages/OnboardingPage/components/TwoPartsTemplate';
import TextBlock from '$/pages/OnboardingPage/components/TextBlock';
import { AnimalType } from '$shared/types/animals';
import DuckTag from '$/pages/OnboardingPage/components/DuckTag';
import AnimalScheme from '$/pages/OnboardingPage/components/AnimalScheme';
import icoVEGG from '$/assets/svg/vegg.svg';
import useAuth from '$/hooks/useAuth';
import LoginWarning from './LoginWarning';
import useCoupons from '$/hooks/balances/useCoupons';
import { onboardingSliderIsLocked } from '$/pages/OnboardingPage/state';
import { int } from '$shared/utils';
import { useSetRecoilState } from 'recoil';
import useCheckUserQuestProgress from '../hooks/useCheckUserQuestProgress';
import Slides from '$/pages/OnboardingPage/constants';

const ThirdQuest = (): JSX.Element => {
    const { t } = useTranslation('OnboardingPage');
    const setSlideIsLocked = useSetRecoilState(onboardingSliderIsLocked);
    const { userAddress, authType } = useAuth();
    const [lastProof, setLastProof] = useState('');
    const { data: vEggsBalance = int(0) } = useCoupons(lastProof);

    const { data: questDataRes } = useCheckUserQuestProgress(userAddress, lastProof, 3);
    const questData = questDataRes?.[0]?.value;

    useEffect(() => {
        setSlideIsLocked((prev) => {
            const updatedSlides = new Set(prev);
            if (!questData) {
                updatedSlides.add(Slides.QUEST_3);
            } else {
                updatedSlides.delete(Slides.QUEST_3);
            }
            return Array.from(updatedSlides);
        });

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [questDataRes]);

    return (
        <TwoPartsTemplate
            rightClassName={st.right}
            left={
                <TextBlock title={`${t('slides.quests.third_quest.title')} ${questData ? '✅' : ''}`}>
                    <div className={st.containerTitle}>
                        <p>{t('slides.quests.third_quest.description')}</p>
                        <p className={st.yellow}>{t('slides.quests.third_quest.description_reward')}</p>
                    </div>
                    <LoginWarning />
                    {userAddress && (
                        <div className={st.cardContainer}>
                            <BuyDucklingCard authType={authType} setLastProof={setLastProof} questData={!!questData} />
                        </div>
                    )}
                </TextBlock>
            }
            right={
                <AnimalScheme
                    animalType={AnimalType.DUCKS}
                    genotype={'LLLLLLLL-HG'}
                    tags={
                        <>
                            <DuckTag title="Hero" className="bg-pink" />
                            <DuckTag title="Rarity: 63%" className="bg-rarity-medium" />
                        </>
                    }
                    comment={
                        <>
                            <span>{t('slides.quests.you_have_text')}</span> <img src={icoVEGG} alt="VEGG" />{' '}
                            <span>{vEggsBalance / 1e8} VEGG</span>
                        </>
                    }
                    commentClassName={st.comment}
                />
            }
        />
    );
};

export default ThirdQuest;
