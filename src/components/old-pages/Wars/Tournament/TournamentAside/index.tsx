import React, { FC, MouseEventHandler, useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useRouteMatch } from 'react-router';
import { Link } from 'react-router-dom';
import { shallowEqual, useSelector } from 'react-redux';

import formatDistance from 'date-fns/formatDistance';
import { EventEmitter } from 'colyseus.js/lib/core/signal';

import type { IPlayerState, IDuckType, WarsState } from '$shared/types';
import { WarsStage } from '$shared/enums';
import { MAX_ROUND, ROUND_DURATION } from '$shared/constants';
import { checkIsWhitelisted } from '$shared/domain/whitelist';

import type { RootState } from '$/store';
import LapService from '$/services/Wars/LapService';
import CaptchaService from '$/services/Wars/CaptchaService';
import history from '$/services/history';
import DangerContent from '$/components/common/DangerContent';
import { reachGoalOnce } from '$/utils/reachGoal';

import useTimer from './useTimer';
import PageLoader from '../../../../common/PageLoader';
import ChooseDuckModal from '../../components/ChooseDuckModal';
import classes from './TournamentAside.module.sass';

const Stats: FC<{ className?: string; stats: StatsItem[] }> = ({ className, stats }) => (
    <div className={`${classes.stats} ${className || ''}`}>
        {stats.map((item) => (
            <div className="stats-item" key={item.title}>
                <div className="stats-item__title">
                    <Trans i18nKey={item.title} />
                </div>
                <div className={`stats-item__space ${className ? classes.stats__space : ''}`} />
                <div className="stats-item__value">
                    <span>{item.major}</span>
                    {!item.minor ? null : <small>&nbsp;{item.minor}</small>}
                </div>
            </div>
        ))}
    </div>
);

const chooseDuckModalCloseEvent = new EventEmitter();

interface TournamentAsideProps {
    wars: WarsState;
    playerState: IPlayerState | null;
}

const TournamentAside: FC<TournamentAsideProps> = ({ wars, playerState }) => {
    const match = useRouteMatch();
    const auth = useSelector<RootState>((state) => state.auth, shallowEqual) as any;
    const [now, setNow] = useState(Date.now());
    const [isBusy, setIsBusy] = useState(false);
    const { t } = useTranslation('translations');
    const interval = useTimer(wars.endDate);
    const featuredStats: StatsItem[] = [
        { title: 'fight.tournament_time_left', major: interval },
        { title: 'fight.tournament_total_prize', major: Math.round(wars.budget * 12) },
        { title: 'fight.total_matches', major: wars.wins },
        {
            title: 'fight.tournament_round_prize',
            major: LapService.format(
                LapService.calculatePrize(wars.base, wars.coefficient, wars.subSum, wars.budget, wars.winsFactor, 10),
            ),
        },
    ];
    const playerStats: StatsItem[] = [
        { title: 'fight.your_wins', major: wars.playersStats.wins },
        {
            title: 'fight.your_place',
            major: Math.min(wars.playersStats.position, wars.gameStats.playersCount),
            minor: `/ ${wars.gameStats.playersCount}`,
        },
        { title: 'fight.total_tokens_earned', major: LapService.format(wars.playersStats.earned) },
    ];
    const [chooseDuckModalOpened, setChooseDuckModalOpened] = useState(false);
    const onDuckModelClose = (duck: null | IDuckType) => {
        chooseDuckModalCloseEvent.invoke(duck);
        setChooseDuckModalOpened(false);
    };

    const play: MouseEventHandler = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (isBusy) return;

        if (!wars.farm) {
            history.push('/promo/fight/farms');

            return;
        }
        reachGoalOnce('CLICKED_PLAY_IN_WARS', wars._id, wars.farm.contract);

        setIsBusy(true);
        if (!checkIsWhitelisted(auth.address)) {
            await CaptchaService.verifyUser();
        }

        setChooseDuckModalOpened(true);
        const selectedDuck = await new Promise((resolve) => {
            chooseDuckModalCloseEvent.register((data) => {
                resolve(data);
                chooseDuckModalCloseEvent.clear();
            });
        });
        if (!selectedDuck) return;
        try {
            if (shouldUseFullscreen() && !document.fullscreenElement) {
                await document.documentElement.requestFullscreen().catch();
            }
        } catch (e) {}
        history.push('/promo/fight/gameplay');
        setIsBusy(false);
    };

    useEffect(() => {
        const intervalId = window.setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => window.clearTimeout(intervalId);
    }, []);

    if (wars.stage === WarsStage.Loading) return <PageLoader />;

    return (
        <div className={classes.root}>
            <a className="content-heading-guide" rel="noreferrer noopener" target="_blank" href={t('guide.fight_link')}>
                <Trans i18nKey="guide.fight_text" />
            </a>
            <h2>
                <Trans i18nKey="fight.tournament" />
            </h2>
            <Stats className={classes.stats_featured} stats={featuredStats} />
            <Stats stats={playerStats} />

            <DangerContent className={classes.text}>{wars.text ? wars.text : t(`fight.tournament_text`)}</DangerContent>
            <div className={classes.caption}>
                {wars.caption ? wars.caption : <Trans i18nKey="fight.tournament_caption" />}
            </div>
            <div className={classes.actions}>
                <div className={classes.actionsRow}>
                    <Link to={`${match.url}/rules`} className={`${classes.action} btn btn-dark btn-lg`}>
                        <Trans i18nKey="fight.check_rules" />
                    </Link>
                    <Link to={`${match.url}/leaderboard`} className={`${classes.action} btn btn-dark btn-lg`}>
                        <Trans i18nKey="fight.leaderboard" />
                    </Link>
                </div>
                <button
                    type="button"
                    onClick={play}
                    disabled={!!playerState?.rentedDuck || isBusy}
                    className={`${classes.play} btn btn-primary btn-lg`}
                >
                    {playerState?.rentedDuck
                        ? t('fight.play_in', { in: getUnlocksIn(playerState.rentedDuck, now) })
                        : t('fight.play')}
                </button>
            </div>
            <ChooseDuckModal open={chooseDuckModalOpened} onClose={onDuckModelClose} />
        </div>
    );
};

export default TournamentAside;

interface StatsItem {
    title: string;
    major: string | number;
    minor?: string | number;
}

function getUnlocksIn(duck: IDuckType, now: number): string {
    // const [ { at } ] = duck.rentedBy
    const at = duck.rentedBy[0]?.at || Date.now();

    return formatDistance(at + ROUND_DURATION * (MAX_ROUND + 1) + 10e3, now, {
        includeSeconds: true,
    });
}

function shouldUseFullscreen(): boolean {
    return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
}
