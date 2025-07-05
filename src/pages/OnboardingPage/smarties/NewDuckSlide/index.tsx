import { Trans } from 'react-i18next';

import icoArrowRight from '$/assets/svg/colored-arrow-right.svg';
import duckling from '$/assets/svg/ducks/duckling.svg';
import duckElonQueen from '$/assets/svg/ducks/elon-queen.svg';
import imgSpice from '$/assets/svg/spice.svg';
import Text from '$/components/common/Text';

import st from './NewDuckSlide.module.scss';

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
