import { VFC } from 'react';
import { useTranslation } from 'react-i18next';

import ExternalLink from '$/components/common/ExternalLink';
import Text from '$/components/common/Text';
import HuntText from '$/components/duck-hunt/HuntText';
import { ROUTES } from '$/constants';

import infinityImg from '../../assets/infinity.svg';
import st from './Metaverse.module.scss';

const Metaverse: VFC = () => {
    const { t } = useTranslation('DuckHunt');
    return (
        <div className={st.container}>
            <img src={infinityImg} alt="" />

            <HuntText thin as="h2" size="h2" className={st.title}>
                {t('metaverse.title')}
            </HuntText>

            <iframe
                className={st.video}
                allowFullScreen
                src="https://www.youtube-nocookie.com/embed/oSrn5ipgFTE"
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />

            <Text as="p" size="medium">
                {t('metaverse.description')}
            </Text>

            <ExternalLink className={st.link} href={ROUTES.HOME}>
                {t('metaverse.link')}
            </ExternalLink>
        </div>
    );
};

export default Metaverse;
