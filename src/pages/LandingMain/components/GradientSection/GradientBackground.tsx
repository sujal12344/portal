import React, { RefObject } from 'react';
import cn from 'classnames';

import GradientSectionEnum from './config';
import useGradientObserver from './hooks';
import st from './GradientSection.module.scss';

interface Props {
    farmsRef: RefObject<HTMLDivElement>;
    communityRef: RefObject<HTMLDivElement>;
    duckEmpireRef: RefObject<HTMLDivElement>;
    playAndEarnRef: RefObject<HTMLDivElement>;
    raiseDucklingRef: RefObject<HTMLDivElement>;
}

const GradientBackground = ({
    farmsRef,
    raiseDucklingRef,
    duckEmpireRef,
    communityRef,
    playAndEarnRef,
}: Props): JSX.Element => {
    const activeSection = useGradientObserver({
        farmsRef,
        raiseDucklingRef,
        duckEmpireRef,
        communityRef,
        playAndEarnRef,
    });

    return (
        <div className={st.gradientBg}>
            <div
                className={cn(st.gradientBgInner, st[GradientSectionEnum.DUCK_EMPIRE], {
                    [st.grVisible]: activeSection === GradientSectionEnum.DUCK_EMPIRE,
                })}
            />

            <div
                className={cn(st.gradientBgInner, st[GradientSectionEnum.PLAY_AND_EARN], {
                    [st.grVisible]: activeSection === GradientSectionEnum.PLAY_AND_EARN,
                })}
            />

            <div
                className={cn(st.gradientBgInner, st[GradientSectionEnum.RAISE_DUCKLING], {
                    [st.grVisible]: activeSection === GradientSectionEnum.RAISE_DUCKLING,
                })}
            />

            <div
                className={cn(st.gradientBgInner, st[GradientSectionEnum.FARMS], {
                    [st.grVisible]: activeSection === GradientSectionEnum.FARMS,
                })}
            />

            <div
                className={cn(st.gradientBgInner, st[GradientSectionEnum.COMMUNITY], {
                    [st.grVisible]: activeSection === GradientSectionEnum.COMMUNITY,
                })}
            />
        </div>
    );
};

export default GradientBackground;
