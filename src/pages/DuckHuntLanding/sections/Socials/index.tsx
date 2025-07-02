import { VFC } from 'react';
import { useTranslation } from 'react-i18next';

import { COMMUNITY_LINK, TELEGRAM_LINK, TWITTER_LINK } from '$shared/constants';

import SocialLink from '$/components/duck-hunt/SocialLink';

import st from './Socials.module.scss';

const Socials: VFC = () => {
    const { t } = useTranslation('DuckHunt');
    return (
        <div className={st.container}>
            <SocialLink href={COMMUNITY_LINK} color="green">
                {t('socials.community')}
            </SocialLink>
            <SocialLink href={TWITTER_LINK} color="violet">
                {t('socials.twitter')}
            </SocialLink>
            <SocialLink href={TELEGRAM_LINK} color="blue">
                {t('socials.telegram')}
            </SocialLink>
        </div>
    );
};

export default Socials;
