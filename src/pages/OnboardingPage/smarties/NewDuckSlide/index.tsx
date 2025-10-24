import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';

import st from './NewDuckSlide.module.scss';

const icoArrowRight = '/svg/colored-arrow-right.svg';
const duckling = '/svg/ducks/duckling.svg';
const duckElonQueen = '/svg/ducks/elon-queen.svg';
const imgSpice = '/svg/spice.svg';
const NewDuckSlide = (): JSX.Element => (
    <div className={st.container}>
        <div className={st.element}>
            <img className={st.img} src={imgSpice} alt="" />

            <Text className={st.text}>$Spice</Text>
        </div>

        <img src={icoArrowRight} alt="" className={st.arrow} />

        <div className={st.element}>
            <img className={st.img} src={duckling} alt="" />

            <Text className={st.text}>
                <Trans ns="OnboardingPage" i18nKey="slides.new_duck.duckling" />
            </Text>
        </div>

        <img src={icoArrowRight} alt="" className={st.arrow} />

        <div className={st.element}>
            <img className={st.img} src={duckElonQueen} alt="" />

            <Text className={st.text}>
                <Trans ns="OnboardingPage" i18nKey="slides.new_duck.duck" />
            </Text>
        </div>
    </div>
);

export default NewDuckSlide;
