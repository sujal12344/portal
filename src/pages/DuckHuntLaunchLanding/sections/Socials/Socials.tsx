import { Trans } from 'react-i18next';

import { COMMUNITY_LINK, TELEGRAM_LINK, TWITTER_LINK } from '$shared/constants';

import SocialLink from '$/components/duck-hunt/SocialLink';

import st from './Socials.module.css';

const Socials = (): JSX.Element => (
    <footer className={st.wrapper}>
        <div className={st.container}>
            <SocialLink href={COMMUNITY_LINK} color="green">
                <Trans i18nKey="landing_hunt_launch.socials.community" />
            </SocialLink>

            <SocialLink href={TWITTER_LINK} color="violet">
                <Trans i18nKey="landing_hunt_launch.socials.twitter" />
            </SocialLink>

            <SocialLink href={TELEGRAM_LINK} color="blue">
                <Trans i18nKey="landing_hunt_launch.socials.telegram" />
            </SocialLink>
        </div>
    </footer>
);

export default Socials;
