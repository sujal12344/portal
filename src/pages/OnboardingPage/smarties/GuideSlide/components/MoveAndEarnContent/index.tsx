import imgHunt from './assets/hunt.png';
import GuideContent from '../../../../components/GuideContent';

const MoveAndEarnContent = (): JSX.Element => (
    <GuideContent
        imgSrc={imgHunt}
        prosKey="onboarding.slides.guide.move_and_earn.content.pros"
        consKey="onboarding.slides.guide.move_and_earn.content.cons"
    />
);

export default MoveAndEarnContent;
