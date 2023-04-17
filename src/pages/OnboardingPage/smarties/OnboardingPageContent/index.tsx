import cn from 'classnames';

import { noop } from '$shared/utils';

import icoClose from '$/assets/sprite/close.svg';
import Overlay from '$/components/Overlay';
import Logo from '$/components/layout/Logo';
import Icon from '$/components/common/Icon';
import ExternalLink from '$/components/common/ExternalLink';
import { ROUTES } from '$/constants';

import Slider from '../../components/Slider';
import SlidesEnum from '../../constants';
import { useOnboarding } from '../../context';
import WelcomeSlide from '../WelcomeSlide';
import EggSlide from '../EggSlide';
import CoreTeam1Slide from '../CoreTeam1Slide';
import CoreTeam2Slide from '../CoreTeam2Slide';
import DuckSlide from '../DuckSlide';
import GenotypeSlide from '../GenotypeSlide';
import GenerationSlide from '../GenerationSlide';
import ColorSlide from '../ColorSlide';
import RaritySlide from '../RaritySlide';
import BreedabilitySlide from '../BreedabilitySlide';
import HowToBreed1Slide from '../HowToBreed1Slide';
import HowToBreed2Slide from '../HowToBreed2Slide';
import HowToBreed3Slide from '../HowToBreed3Slide';
import DucklingSlide from '../DucklingSlide';
import NewDuckSlide from '../NewDuckSlide';
import HowToUseDuck1Slide from '../HowToUseDuck1Slide';
import HowToUseDuck2Slide from '../HowToUseDuck2Slide';
import GuideSlide from '../GuideSlide';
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

    return (
        <Overlay isShown onClose={noop} className={st.overlay}>
            <header className={st.header}>
                <Logo />

                <div className={st.right}>
                    <ExternalLink href={ROUTES.GUIDE} className={cn(st.button, st.link)}>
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
