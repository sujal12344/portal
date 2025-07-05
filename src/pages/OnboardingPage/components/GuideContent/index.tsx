import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';

import st from './GuideContent.module.scss';

interface Props {
    imgSrc: string;
    prosKey: string;
    consKey: string;
}

const GuideContent = ({ imgSrc, prosKey, consKey }: Props): JSX.Element => (
    <div className={st.container}>
        <img className={st.img} src={imgSrc} alt="" />

        <div className={st.comparison}>
            <div className={st.col}>
                <Text as="p" color="green" align="center" className={st.title}>
                    <Trans ns="OnboardingPage" i18nKey="slides.guide.common.pros" />
                </Text>

                <Text as="p" align="center">
                    <Trans i18nKey={prosKey} />
                </Text>
            </div>

            <div className={st.col}>
                <Text as="p" color="red" align="center" className={st.title}>
                    <Trans ns="OnboardingPage" i18nKey="slides.guide.common.cons" />
                </Text>

                <Text as="p" align="center">
                    <Trans i18nKey={consKey} />
                </Text>
            </div>
        </div>
    </div>
);

export default GuideContent;
