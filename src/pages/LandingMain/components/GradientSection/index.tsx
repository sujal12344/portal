import React, { useRef } from 'react';

import DuckEmpire from '../DuckEmpire';
import PlayAndEarn from '../PlayAndEarn';
import RaiseDuckling from '../RaiseDuckling';
import CollectiveFarms from '../CollectiveFarms';
import Community from '../Community';
import GradientBackground from './GradientBackground';
import GradientSectionEnum from './config';
import st from './GradientSection.module.scss';

const GradientSection = (): JSX.Element => {
    const farmsRef = useRef<HTMLDivElement>(null);
    const communityRef = useRef<HTMLDivElement>(null);
    const duckEmpireRef = useRef<HTMLDivElement>(null);
    const playAndEarnRef = useRef<HTMLDivElement>(null);
    const raiseDucklingRef = useRef<HTMLDivElement>(null);

    return (
        <div className={st.gradientBgWrapper}>
            <GradientBackground
                farmsRef={farmsRef}
                communityRef={communityRef}
                duckEmpireRef={duckEmpireRef}
                playAndEarnRef={playAndEarnRef}
                raiseDucklingRef={raiseDucklingRef}
            />

            <DuckEmpire className={st.fixGradient} id={GradientSectionEnum.DUCK_EMPIRE} ref={duckEmpireRef} />

            <PlayAndEarn id={GradientSectionEnum.PLAY_AND_EARN} ref={playAndEarnRef} />

            <RaiseDuckling id={GradientSectionEnum.RAISE_DUCKLING} ref={raiseDucklingRef} />

            <CollectiveFarms id={GradientSectionEnum.FARMS} ref={farmsRef} />

            <Community id={GradientSectionEnum.COMMUNITY} ref={communityRef} />
        </div>
    );
};

export default GradientSection;
