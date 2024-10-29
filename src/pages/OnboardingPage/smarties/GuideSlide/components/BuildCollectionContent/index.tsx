import GuideContent from '../../../../components/GuideContent';
import imgDucks from './assets/ducks.svg';

const BuildCollectionContent = (): JSX.Element => (
    <GuideContent
        imgSrc={imgDucks}
        prosKey="onboarding.slides.guide.build_collection.content.pros"
        consKey="onboarding.slides.guide.build_collection.content.cons"
    />
);

export default BuildCollectionContent;
