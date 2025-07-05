import EmptyStakingItem from '$/components/Cards/EmptyStakingItem';
import { ANIMAL_PROPERTIES } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';
import st from '../QuestSlide.module.scss';
import { useTranslation } from 'react-i18next';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { useEffect, useState } from 'react';
import TextBlock from '$/pages/OnboardingPage/components/TextBlock';
import TwoPartsTemplate from '$/pages/OnboardingPage/components/TwoPartsTemplate';
import AnimalScheme from '$/pages/OnboardingPage/components/AnimalScheme';
import DuckTag from '$/pages/OnboardingPage/components/DuckTag';
import icoVEGG from '$/assets/svg/vegg.svg';
import LoginWarning from './LoginWarning';
import useAuth from '$/hooks/useAuth';
import useCoupons from '$/hooks/balances/useCoupons';
import { onboardingSliderIsLocked } from '$/pages/OnboardingPage/state';
import { int } from '$shared/utils';
import { useSetRecoilState } from 'recoil';
import useCheckUserQuestProgress from '../hooks/useCheckUserQuestProgress';
import Slides from '$/pages/OnboardingPage/constants';

const SecondQuest = (): JSX.Element => {
    const setSlideIsLocked = useSetRecoilState(onboardingSliderIsLocked);
    const { userAddress, authType } = useAuth();
    const [lastProof, setLastProof] = useState('');
    const { data: vEggsBalance = int(0) } = useCoupons(lastProof);

    const { data: questDataRes } = useCheckUserQuestProgress(userAddress, lastProof, 2);
    const questData = (questDataRes?.map((quest) => quest.key.split('_')[1]) as AnimalType[]) || [];
    const animalTypes = [AnimalType.DUCKS, AnimalType.TURTLES, AnimalType.CANINES, AnimalType.FELINES];
    const userFinishedQuest = animalTypes.every((item) => questData.includes(item));
    const { t } = useTranslation('OnboardingPage');

    const buyStakingItemSpecial = async (animalType: AnimalType, color: string) => {
        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.questTwoBuyStakingItemSpecial,
            authType,
            animalType,
            color,
        );

        await waitForTransaction();
        const key = ANIMAL_PROPERTIES[animalType].stakingItemSingular;
        setLastProof(`${key}-${color}`);
        showSuccessMessage(t, 'slides.quests.second_quest.successfully_bought', {
            stakingItem: t(`${key}.name`),
        });
    };

    useEffect(() => {
        setSlideIsLocked((prev) => {
            const updatedSlides = new Set(prev);
            if (!userFinishedQuest) {
                updatedSlides.add(Slides.QUEST_2);
            } else {
                updatedSlides.delete(Slides.QUEST_2);
            }
            return Array.from(updatedSlides);
        });

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [questDataRes]);

    return (
        <TwoPartsTemplate
            rightClassName={st.right}
            left={
                <TextBlock title={`${t('slides.quests.second_quest.title')} ${userFinishedQuest ? '✅' : ''}`}>
                    <div className={st.containerTitle}>
                        <p>{t('slides.quests.second_quest.description')}</p>
                    </div>
                    <div className={st.questTrackContainer}>
                        <p>{t('slides.quests.second_quest.instructions')} </p>
                        <p className={st.yellow}>{t('slides.quests.second_quest.instructions_reward')}</p>

                        <ul>
                            <li>
                                {t('slides.quests.second_quest.items.ducks')}{' '}
                                {questData.includes(AnimalType.DUCKS) && '✅'}
                            </li>
                            <li>
                                {t('slides.quests.second_quest.items.turtles')}{' '}
                                {questData.includes(AnimalType.TURTLES) && '✅'}
                            </li>
                            <li>
                                {t('slides.quests.second_quest.items.canines')}{' '}
                                {questData.includes(AnimalType.CANINES) && '✅'}
                            </li>
                            <li>
                                {t('slides.quests.second_quest.items.felines')}{' '}
                                {questData.includes(AnimalType.FELINES) && '✅'}
                            </li>
                        </ul>
                    </div>

                    <LoginWarning />

                    {userAddress && (
                        <div className={st.stakingItemsContainer}>
                            {animalTypes.map((animalType) => (
                                <EmptyStakingItem
                                    key={animalType}
                                    animalType={animalType}
                                    color={Object.keys(ANIMAL_PROPERTIES[animalType].colors)[0]}
                                    cardClassName={st.stakingItem}
                                    footerText={t('slides.quests.second_quest.buy', { animalType })}
                                    onClick={async () =>
                                        buyStakingItemSpecial(
                                            animalType,
                                            Object.keys(ANIMAL_PROPERTIES[animalType].colors)[0],
                                        )
                                    }
                                    isAuth={!!authType}
                                    disabled={questData.includes(animalType)}
                                />
                            ))}
                        </div>
                    )}
                </TextBlock>
            }
            right={
                <AnimalScheme
                    animalType={AnimalType.FELINES}
                    genotype={'EDDDCCCD-LA'}
                    tags={
                        <>
                            <DuckTag title="Lord" className="bg-primary" />
                            <DuckTag title="Rarity: 100%" className="bg-rarity-full" />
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

export default SecondQuest;
