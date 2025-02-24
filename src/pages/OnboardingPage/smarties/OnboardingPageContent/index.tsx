import cn from 'classnames';

import { noop } from '$shared/utils';

import icoClose from '$/assets/sprite/close.svg';
import Overlay from '$/components/Overlay';
import ExternalLink from '$/components/common/ExternalLink';
import Icon from '$/components/common/Icon';
import Logo from '$/components/layout/Logo';

import Slider from '../../components/Slider';
import SlidesEnum from '../../constants';
import { useOnboarding } from '../../context';
import BreedabilitySlide from '../BreedabilitySlide';
import ColorSlide from '../ColorSlide';
import CoreTeam1Slide from '../CoreTeam1Slide';
import CoreTeam2Slide from '../CoreTeam2Slide';
import DuckSlide from '../DuckSlide';
import DucklingSlide from '../DucklingSlide';
import EggSlide from '../EggSlide';
import GenerationSlide from '../GenerationSlide';
import GenotypeSlide from '../GenotypeSlide';
import GuideSlide from '../GuideSlide';
import HowToBreed1Slide from '../HowToBreed1Slide';
import HowToBreed2Slide from '../HowToBreed2Slide';
import HowToBreed3Slide from '../HowToBreed3Slide';
import HowToUseDuck1Slide from '../HowToUseDuck1Slide';
import HowToUseDuck2Slide from '../HowToUseDuck2Slide';
import NewDuckSlide from '../NewDuckSlide';
import RaritySlide from '../RaritySlide';
import WelcomeSlide from '../WelcomeSlide';
import st from './OnboardingPageContent.module.scss';

const slides = {
    [SlidesEnum.WELCOME]: <WelcomeSlide />,
    [SlidesEnum.EGG]: <EggSlide />,
    [SlidesEnum.CORE_TEAM_1]: <CoreTeam1Slide />,
    [SlidesEnum.CORE_TEAM_2]: <CoreTeam2Slide />,
    [SlidesEnum.DUCK]: <DuckSlide />,
    [SlidesEnum.GENOTYPE]: <GenotypeSlide />,
    [SlidesEnum.GENERATION]: <GenerationSlide />,
    [SlidesEnum.COLOR]: <ColorSlide />,
    [SlidesEnum.RARITY]: <RaritySlide />,
    [SlidesEnum.BREEDABILITY]: <BreedabilitySlide />,
    [SlidesEnum.HOW_TO_BREED_1]: <HowToBreed1Slide />,
    [SlidesEnum.HOW_TO_BREED_2]: <HowToBreed2Slide />,
    [SlidesEnum.HOW_TO_BREED_3]: <HowToBreed3Slide />,
    [SlidesEnum.DUCKLING]: <DucklingSlide />,
    [SlidesEnum.NEW_DUCK]: <NewDuckSlide />,
    [SlidesEnum.HOW_TO_USE_DUCK_1]: <HowToUseDuck1Slide />,
    [SlidesEnum.HOW_TO_USE_DUCK_2]: <HowToUseDuck2Slide />,
    [SlidesEnum.GUIDE]: <GuideSlide />,
};

const OnboardingPageContent = (): JSX.Element => {
    const { handleClose } = useOnboarding();
    const guideLink = 'https://arkimals.gitbook.io/guides';

    return (
        <Overlay isShown onClose={noop} className={st.overlay}>
            <header className={st.header}>
                <Logo />

                <div className={st.right}>
                    <ExternalLink href={guideLink} className={cn(st.button, st.link)}>
                        To a Full Guide
                    </ExternalLink>

                    <button type="button" onClick={handleClose} className={st.button}>
                        <Icon size="small" item={icoClose} />
                    </button>
                </div>
            </header>

            <div className={st.content}>
                <Slider slides={slides} />
            </div>
        </Overlay>
    );
};

export default OnboardingPageContent;
