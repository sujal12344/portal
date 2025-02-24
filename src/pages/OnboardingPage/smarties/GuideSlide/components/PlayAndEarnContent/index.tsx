import GuideContent from '../../../../components/GuideContent';
import imgDuckWar from './assets/chooseDuckPic.png';

const PlayAndEarnContent = (): JSX.Element => (
    <GuideContent
        imgSrc={imgDuckWar}
        prosKey="onboarding.slides.guide.play_and_earn.content.pros"
        consKey="onboarding.slides.guide.play_and_earn.content.cons"
    />
);

export default PlayAndEarnContent;
