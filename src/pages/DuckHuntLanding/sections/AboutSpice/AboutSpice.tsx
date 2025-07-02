import { useTranslation } from 'react-i18next';

import ExternalLink from '$/components/common/ExternalLink';
import Text from '$/components/common/Text';
import HuntText from '$/components/duck-hunt/HuntText';
import { ROUTES } from '$/constants';

import st from './AboutSpice.module.css';

const AboutSpice = (): JSX.Element => {
    const { t } = useTranslation('DuckHunt');
    return (
        <div className={st.container}>
            <Text size="small" className={st.text}>
                {t('about_spice.caption')}
            </Text>

            <HuntText thin as="h2" size="h3" color="blue">
                {t('about_spice.title')}
            </HuntText>

            <Text as="p" size="medium" className={st.text}>
                {t('about_spice.description')}
            </Text>

            <ExternalLink className={st.link} href={ROUTES.HOME}>
                {t('about_spice.link')}
            </ExternalLink>

            <div className={st.spiceImage}>
                <img width={90} alt="SPICE token" src="/static/img/token/spice.svg" />
            </div>
        </div>
    );
};

export default AboutSpice;
