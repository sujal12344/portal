import React, { createRef, FC, useEffect } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { WarsState, Gameplay } from '$shared/types';

import classes from '../UI.module.sass';
// import GameplayService from '../../../../../../services/Wars/GameplayService';
// import { GameplayEvents } from '../../../../../../services/Wars/GameplayEvents';
import RoundLog from './RoundLog';

interface InfoProps {
    wars: WarsState;
    gameplayState: Gameplay;
}

const Info: FC<InfoProps> = ({ gameplayState, wars }) => {
    const rounds = gameplayState?.rounds || [];
    const scrollRef = createRef<HTMLDivElement>();
    const { t } = useTranslation('translations');

    useEffect(() => {
        const scrollElement = scrollRef.current;
        if (!scrollElement) return;
        scrollElement.scrollTo(
            0,
            scrollElement.scrollHeight - (scrollElement.parentElement as HTMLDivElement).offsetHeight * 2,
        );
    }, [scrollRef]);

    return (
        <div className={`${classes.info} ${classes.window}`}>
            <h3>
                <Trans i18nKey="fight.information" />
            </h3>
            <div className={classes.info__logs}>
                <div ref={scrollRef} className={classes.info__scroll}>
                    {rounds.map((round, idx) => (
                        <RoundLog
                            t={t}
                            key={round.finishIn}
                            idx={idx}
                            wars={wars}
                            round={round}
                            isCurrent={idx === gameplayState.currentRound}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Info;
