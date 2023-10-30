import { FC } from 'react';
import { Trans } from 'react-i18next';

import type { Gameplay, GameplayPlayer, GameplayTurnState, WarsState } from '$shared/types';
import { BASE_HP, MAX_ROUND } from '$shared/constants';
import { GameplayActionType, WarsStage } from '$shared/enums';

import ducksService from '$/services/api/ducks';

import useRoundTimer from './useRoundTimer';
import TargetPoints from '../../components/TargetPoints';
import classes from './HUD.module.sass';
import DamageAndHeal from '../DamageAndHeal/DamageAndHeal';

interface HUDProps {
    wars: WarsState;
    gameplayState: Gameplay;
    turnState: GameplayTurnState;
    currentRound: number;
    updateTurnState: (turnState: GameplayTurnState) => void;
}

function getPlayerId(playerIdFromState: string, gameplayState: Gameplay): string {
    let playerId = '';

    if (playerIdFromState) {
        playerId = playerIdFromState;
    } else if (gameplayState) {
        playerId = String(Array.from(gameplayState.players.keys())[0]);
    }

    return playerId;
}

function setOpponentJedi(opponent: GameplayPlayer): string | null {
    let opponentJedi: string | null;

    if (opponent) {
        if (opponent.signed) {
            opponentJedi = ducksService.getDuckImageByAssetId(opponent.duck.assetId);
        } else {
            opponentJedi = null;
        }
    } else {
        opponentJedi = null;
    }

    return opponentJedi;
}

const HUD: FC<HUDProps> = ({ wars, gameplayState, turnState, updateTurnState, currentRound }) => {
    const round = gameplayState ? gameplayState.rounds[gameplayState.currentRound] : null;
    const playerId = getPlayerId(wars.playerId, gameplayState);
    const player: GameplayPlayer = !gameplayState ? null : gameplayState.players[playerId];
    const playerJedi = !player ? null : ducksService.getDuckImageByAssetId(player.duck.assetId);
    const opponent: GameplayPlayer = !gameplayState ? null : gameplayState.players[wars.opponentId];
    const opponentJedi = setOpponentJedi(opponent);
    const roundTimer = useRoundTimer(round);
    const players = !opponent ? [] : [player, opponent];

    function initiateHealth(player: GameplayPlayer): number {
        //TODO Create helper function to only need to manage this on 1 place!!
        let hp = BASE_HP;
        if (player?.duck.items.find((item) => item === 'CUPID')) {
            hp += 20;
        }
        if (player?.duck.items.find((item) => item === 'TURTLE')) {
            hp += 5;
        }
        if (player?.duck.items.find((item) => item === 'FIRE_HELMET')) {
            hp += 5;
        }
        if (player?.duck.items.find((item) => item === 'FIRE_TAIL')) {
            hp += 2;
        }

        return hp;
    }

    return (
        <div className={classes.root}>
            <div className={classes.tour_gameplay_3} />
            <div className={classes.tour_gameplay_4} />

            <div className={`${classes.kid}`} />
            <div className={`${classes.kid} ${classes.kid_opponent} ${!opponent ? classes.kid_unknown : ''}`} />
            <div className={`${classes.jedi}`} style={{ backgroundImage: `url(${playerJedi})` }} />
            <div
                className={`${classes.jedi} ${classes.jedi_opponent} ${!opponent ? classes.jedi_unknown : ''}`}
                style={{ backgroundImage: `url(${opponentJedi})` }}
            />
            {wars.stage < WarsStage.Battle ? <div className={classes.loading} /> : null}
            {players.map((innerPlayer) => (
                <div
                    key={innerPlayer.id}
                    className={`${classes.hp} ${classes[`hp_${innerPlayer === player ? 'player' : 'opponent'}`]}`}
                >
                    <p className={classes.hp__player}>
                        <Trans i18nKey={innerPlayer === player ? 'fight.you' : 'fight.opponent'} />
                    </p>
                    <div
                        className={classes.hp__bar}
                        style={{ width: `${(innerPlayer.hp / initiateHealth(innerPlayer)) * 100}%` }}
                    />
                    <div className={classes.hp__text}>
                        {innerPlayer.hp}/{initiateHealth(innerPlayer)}
                    </div>
                </div>
            ))}

            {wars.stage === WarsStage.Battle &&
            (turnState.selectedMove || currentRound !== gameplayState.currentRound) ? (
                <>
                    <TargetPoints
                        player={player}
                        turnState={turnState}
                        updateTurnState={updateTurnState}
                        type={GameplayActionType.Defense}
                        gameplay={gameplayState}
                        playerId={wars.opponentId}
                    />
                    <TargetPoints
                        player={player}
                        turnState={turnState}
                        updateTurnState={updateTurnState}
                        type={GameplayActionType.Attack}
                        gameplay={gameplayState}
                        playerId={wars.playerId}
                    />
                </>
            ) : null}
            <DamageAndHeal gameplay={gameplayState} playerId={wars.playerId} opponentId={wars.opponentId} />
            {!round ? null : (
                <>
                    <div className={`${classes.timer}`}>{roundTimer}</div>
                    <div className={classes.round}>
                        <Trans i18nKey="fight.round" /> {gameplayState.currentRound + 1}
                        <small>&nbsp;/&nbsp;{MAX_ROUND + 1}</small>
                    </div>
                </>
            )}
        </div>
    );
};

export default HUD;
