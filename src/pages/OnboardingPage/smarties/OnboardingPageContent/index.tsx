import cn from 'classnames';

import { noop } from '$shared/utils';

import Overlay from '$/components/Overlay';
import ExternalLink from '$/components/common/ExternalLink';
import Icon from '$/components/common/Icon';
import Logo from '$/components/layout/Logo';

import Slider from '../../components/Slider';
import { useOnboarding } from '../../context';
import BreedabilitySlide from '../BreedabilitySlide';
import ColorSlide from '../ColorSlide';
import CoreTeam1Slide from '../CoreTeamSlide';
import DucklingSlide from '../DucklingSlide';
import EggSlide from '../EggSlide';
import GenerationSlide from '../GenerationSlide';
import GenotypeSlide from '../GenotypeSlide';
import RaritySlide from '../RaritySlide';
import WelcomeSlide from '../WelcomeSlide';
import st from './OnboardingPageContent.module.scss';
import { useTranslation } from 'react-i18next';
import { AnimalType } from '$shared/types/animals';
import AnimalSlide from '../AnimalSlide';
import Slides from '../../constants';
import FarmingSlide from '../FarmingSlide';
import NextStepSlide from '../NextStepSlide';
import FirstQuest from '../QuestSlide/components/FirstQuest';
import SecondQuest from '../QuestSlide/components/SecondQuest';
import ThirdQuest from '../QuestSlide/components/ThirdQuest';
import WavesSlide from '../WavesSlide';
import QuestsIntroduction from '../QuestSlide/components/QuestsIntroduction';

const icoClose = '/img/assets/sprite/close.svg';

const animalSlides = Object.fromEntries(
    Object.values(AnimalType).map((key, index) => [[Slides.CORE_TEAM_1 + index + 1], <AnimalSlide animalType={key} />]),
);
const slides = {
    [Slides.WELCOME]: <WelcomeSlide />,
    [Slides.EGG]: <EggSlide />,
    [Slides.CORE_TEAM_1]: <CoreTeam1Slide />,
    ...animalSlides,
    [Slides.WAVES]: <WavesSlide />,
    [Slides.QUESTS_INTRODUCTION]: <QuestsIntroduction />,
    [Slides.QUEST_1]: <FirstQuest />,
    [Slides.GENOTYPE]: <GenotypeSlide />,
    [Slides.GENERATION]: <GenerationSlide />,
    [Slides.COLOR]: <ColorSlide />,
    [Slides.RARITY]: <RaritySlide />,
    [Slides.BREEDABILITY]: <BreedabilitySlide />,
    [Slides.FARMING]: <FarmingSlide />,
    [Slides.QUEST_2]: <SecondQuest />,
    [Slides.DUCKLING]: <DucklingSlide />,
    [Slides.QUEST_3]: <ThirdQuest />,
    [Slides.NEXT_STEP]: <NextStepSlide />,
};

const OnboardingPageContent = (): JSX.Element => {
    const { handleClose } = useOnboarding();
    const { t } = useTranslation('OnboardingPage');
    const guideLink = 'https://arkimals.gitbook.io/guides';

    return (
        <Overlay isShown onClose={noop} className={st.overlay}>
            <header className={st.header}>
                <Logo />

                <div className={st.right}>
                    <ExternalLink href={guideLink} className={cn(st.button, st.link)}>
                        {t('full_guide')}
                    </ExternalLink>

                    <button type="button" onClick={handleClose} className={st.button}>
                        <Icon size="small" item={icoClose} />
                    </button>
                </div>
            </header>

            <div className={st.content}>
                <Slider slides={slides} initialIndex={0} />
            </div>
        </Overlay>
    );
};

export default OnboardingPageContent;
