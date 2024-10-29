import GuideContent from '../../../../components/GuideContent';
import imgTractor from './assets/tractor.svg';

const PlayAndEarnContent = (): JSX.Element => (
    <GuideContent
        imgSrc={imgTractor}
        prosKey="onboarding.slides.guide.play_and_earn.content.pros"
        consKey="onboarding.slides.guide.play_and_earn.content.cons"
    />
);

export default PlayAndEarnContent;
