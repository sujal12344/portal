import imgDuckAndEgg from './assets/duck-and-egg.svg';
import GuideContent from '../../../../components/GuideContent';

const PassiveIncomeContent = (): JSX.Element => (
    <GuideContent
        imgSrc={imgDuckAndEgg}
        prosKey="onboarding.slides.guide.passive_income.content.pros"
        consKey="onboarding.slides.guide.passive_income.content.cons"
    />
);

export default PassiveIncomeContent;
