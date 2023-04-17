import { FC, useState } from 'react';
import { Trans } from 'react-i18next';
import cn from 'classnames';

import type { GameplayMove } from '$shared/types';
import { BASE_POWER } from '$shared/constants';
import { GameplayActionType } from '$shared/enums';

import classes from './MoveCard.module.sass';

interface MoveCardProps {
    move: GameplayMove;
    active?: boolean;
    onClick: () => void;
    bonus: number;
    isFrozen: boolean;
}

const MoveCard: FC<MoveCardProps> = ({ active, move, onClick, bonus, isFrozen }) => {
    const [isOver, setIsOver] = useState(false);
    const mobileOnly = (flag: boolean) => (isTouchDevice() ? setIsOver(flag) : void 0);
    const desktopOnly = (flag: boolean) => (!isTouchDevice() ? setIsOver(flag) : void 0);

    return (
        <div
            role="tooltip"
            onClick={onClick}
            onKeyPress={onClick}
            onTouchStart={() => mobileOnly(true)}
            onTouchCancel={() => mobileOnly(false)}
            onTouchEnd={() => mobileOnly(false)}
            onMouseEnter={() => desktopOnly(true)}
            onMouseLeave={() => desktopOnly(false)}
            className={cn(classes.card, classes[move.key], {
                [classes.active]: active,
                [classes.isOver]: isOver,
                [classes.isFrozen]: isFrozen,
            })}
        >
            <div className={classes.hint}>
                <h2 className={classes.hint__title}>
                    <Trans i18nKey={`fight.move_${move.key}`} />
                </h2>
                <div className={classes.hint__text}>
                    {getMoveDescription(move, bonus).map((text) => (
                        <p key={text}>{text}</p>
                    ))}
                </div>
                <p>{isFrozen ? <Trans i18nKey="fight.move_frozen" /> : ''}</p>
            </div>
        </div>
    );
};

export default MoveCard;

function getMoveDescription(move: GameplayMove, bonus: number): string[] {
    const texts = new Array<string>();

    if (!move) return [];
    move.actions.forEach((action, actionKey) => {
        switch (actionKey as GameplayActionType) {
            case GameplayActionType.Attack: {
                let text = `Gives ${action.count} Attack Point`;
                if (action.factor) {
                    text += `(${action.factor > 0 ? '+' : ''}${action.factor * 50}% damage)`;
                }
                texts.push(text);
                break;
            }
            case GameplayActionType.Piercing_Attack: {
                texts.push(`Makes your Attack Points Armour-piercing!`);
                break;
            }
            case GameplayActionType.Defense:
                texts.push(
                    `Gives ${
                        // eslint-disable-next-line no-nested-ternary
                        action.count ? (action.count + bonus >= 3 ? 3 : action.count + bonus) : bonus
                    } Defense Point`,
                );
                break;
            case GameplayActionType.Freeze:
                texts.push(
                    `Freezes the opponent in the ${action.factor} following turn(s), does nothing if the opponent is a Jackpot duck`,
                );
                break;
            case GameplayActionType.Bonus_Shield:
                texts.push(`Gives a bonus shield for ${action.factor} turn(s)`);
                break;
            case GameplayActionType.Deflect:
                texts.push(`Deflects any card played by the opponent, does nothing if the opponent is a Jackpot duck`);
                break;
            case GameplayActionType.Reflect:
                texts.push(`Reflect damage for ${10 * (action.factor || 0)} %`);
                break;
            case GameplayActionType.Heal: {
                const factor = action.factor || 0;
                if (factor > 0) texts.push(`Heal for ${BASE_POWER * 0.5 * factor} HP`);
                else if (factor < 0) texts.push(`Self damage for ${BASE_POWER * 0.5 * Math.abs(factor)} HP`);
                break;
            }
            case GameplayActionType.HealEnemy:
                texts.push(`Heal opponent for ${BASE_POWER * 0.5 * (action.factor || 0)} HP`);
                break;
            case GameplayActionType.Freeze_Card:
                texts.push(`Freezes a card from your opponent for ${action.factor} turns`);
                break;
        }
    });

    return texts;
}

function isTouchDevice(): boolean {
    return (
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        // @ts-expect-error no typings for msMaxTouchPoints
        globalThis.navigator.msMaxTouchPoints > 0
    );
}
