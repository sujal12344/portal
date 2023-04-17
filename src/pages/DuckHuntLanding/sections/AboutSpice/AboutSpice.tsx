import React from 'react';
import { Trans } from 'react-i18next';

import { ROUTES } from '$/constants';
import HuntText from '$/components/duck-hunt/HuntText';
import Text from '$/components/common/Text';
import ExternalLink from '$/components/common/ExternalLink';

import st from './AboutSpice.module.css';

const AboutSpice = (): JSX.Element => (
    <div className={st.container}>
        <Text size="small" className={st.text}>
            <Trans i18nKey="duck_hunt_landing.about_spice.caption" />
        </Text>

        <HuntText thin as="h2" size="h3" color="blue">
            <Trans i18nKey="duck_hunt_landing.about_spice.title" />
        </HuntText>

        <Trans
            i18nKey="duck_hunt_landing.about_spice.description"
            components={{
                p: <Text as="p" size="medium" className={st.text} />,
            }}
        />

        <ExternalLink className={st.link} href={ROUTES.HOME}>
            <Trans i18nKey="duck_hunt_landing.about_spice.link" />
        </ExternalLink>

        <div className={st.spiceImage}>
            <img width={90} alt="SPICE token" src="/static/img/token/spice.svg" />
        </div>
    </div>
);

export default AboutSpice;
