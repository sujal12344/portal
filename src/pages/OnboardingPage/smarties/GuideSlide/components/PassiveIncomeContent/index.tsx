import GuideContent from '../../../../components/GuideContent';
import imgDuckAndEgg from './assets/duck-and-egg.svg';

const PassiveIncomeContent = (): JSX.Element => (
    <GuideContent
        imgSrc={imgDuckAndEgg}
        prosKey="onboarding.slides.guide.passive_income.content.pros"
        consKey="onboarding.slides.guide.passive_income.content.cons"
    />
);

export default PassiveIncomeContent;
