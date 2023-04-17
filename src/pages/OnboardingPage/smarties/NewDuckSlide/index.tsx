import { Trans } from 'react-i18next';

import imgSpice from '$/assets/svg/spice.svg';
import duckling from '$/assets/svg/ducks/duckling.svg';
import duckElonQueen from '$/assets/svg/ducks/elon-queen.svg';
import icoArrowRight from '$/assets/svg/colored-arrow-right.svg';
import Text from '$/components/common/Text';

import st from './NewDuckSlide.module.scss';

const NewDuckSlide = (): JSX.Element => (
    <div className={st.wrapper}>
        <div className={st.container}>
            <div className={st.element}>
                <img className={st.img} src={imgSpice} alt="" />

                <Text className={st.text}>$Spice</Text>
            </div>

            <div className={st.arrow}>
                <img src={icoArrowRight} alt="" />
            </div>

            <div className={st.element}>
                <img className={st.img} src={duckling} alt="" />

                <Text className={st.text}>
                    <Trans i18nKey="onboarding.slides.new_duck.duckling" />
                </Text>
            </div>

            <div className={st.arrow}>
                <img src={icoArrowRight} alt="" />
            </div>

            <div className={st.element}>
                <img className={st.img} src={duckElonQueen} alt="" />

                <Text className={st.text}>
                    <Trans i18nKey="onboarding.slides.new_duck.duck" />
                </Text>
            </div>
        </div>
    </div>
);

export default NewDuckSlide;
