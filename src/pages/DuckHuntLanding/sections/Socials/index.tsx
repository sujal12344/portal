import { VFC } from 'react';
import { Trans } from 'react-i18next';

import { COMMUNITY_LINK, TELEGRAM_LINK, TWITTER_LINK } from '$shared/constants';

import SocialLink from '$/components/duck-hunt/SocialLink';

import st from './Socials.module.scss';

const Socials: VFC = () => (
    <div className={st.container}>
        <SocialLink href={COMMUNITY_LINK} color="green">
            <Trans i18nKey="duck_hunt_landing.socials.community" />
        </SocialLink>
        <SocialLink href={TWITTER_LINK} color="violet">
            <Trans i18nKey="duck_hunt_landing.socials.twitter" />
        </SocialLink>
        <SocialLink href={TELEGRAM_LINK} color="blue">
            <Trans i18nKey="duck_hunt_landing.socials.telegram" />
        </SocialLink>
    </div>
);

export default Socials;
