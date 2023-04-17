import React, { FC } from 'react';
import { Trans } from 'react-i18next';

import type { WarsState } from '$shared/types';

import AdsComponent from '$/components/Ads/AdsComponent';

import classes from './UI.module.sass';

interface MatchmakingProps {
    wars: WarsState;
}
const Matchmaking: FC<MatchmakingProps> = () => (
    <div className={`${classes.window} ${classes.matchmaking}`}>
        <h3>
            <Trans i18nKey="fight.matchmaking_title" />
            ...
        </h3>
        <AdsComponent />
    </div>
);

export default Matchmaking;
