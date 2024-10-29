// eslint-disable-next-line max-classes-per-file
import { ArraySchema, MapSchema, Schema, type } from '@colyseus/schema';

import type {
    DuckAchievements,
    Gameplay,
    GameplayAction,
    GameplayAvailableMoves,
    GameplayMove,
    GameplayPlayer,
    GameplayPlayerAction,
    GameplayPlayerDuck,
    GameplayPlayerMove,
    GameplayRound,
    GameplayRoundResult,
    GameplayTurnState,
} from '$shared/types';

import { BASE_HP, CARDS_PER_ROUND } from '$shared/constants';
import { GameplayActionTarget, GameplayActionType } from '$shared/enums';

import { calculateBonusDamage, calculateBonusHp, calculateDamagePrevention } from '$shared/domain/gameplay';
import { CycledCollection } from './CycledCollection';

export class GameplayPlayerActionSchema extends Schema implements GameplayPlayerAction {
    @type('string')
    type: GameplayActionType;

    @type(['string'])
    targets: GameplayActionTarget[];

    constructor(actionType: string, targets: string[]) {
        super();
        this.type = actionType as any;
        this.targets = new ArraySchema<string>() as any;
        if (targets) {
            targets.forEach((target) => this.targets.push(target as any));
        }
    }
}

export class GameplayActionSchema extends Schema implements GameplayAction {
    @type('int8')
    count?: number;

    @type('number')
    factor?: number;

    constructor(action: GameplayAction) {
        super();
        this.count = action.count;
        this.factor = action.factor;
    }
}

export class GameplayPlayerDuckAchievementsSchema extends Schema implements DuckAchievements {
    @type(['string'])
    a: string[];

    @type('number')
    n: number | null;

    constructor(achievements: DuckAchievements) {
        super();
        this.a = new ArraySchema<string>(...achievements.a) as unknown as string[];
        this.n = achievements.n;
    }
}

export class GameplayPlayerDuckSchema extends Schema implements GameplayPlayerDuck {
    @type('string')
    name: string;

    @type('string')
    assetId: string;

    @type(GameplayPlayerDuckAchievementsSchema)
    achievements: DuckAchievements;

    @type(['string'])
    items: string[];

    @type('number')
    issueHeight: number;

    @type('number')
    rarity: number;

    @type('number')
    lvl: number;

    constructor(duck: GameplayPlayerDuck) {
        super();
        this.assetId = duck.assetId;
        this.name = duck.name;
        this.achievements = new GameplayPlayerDuckAchievementsSchema(duck.achievements);
        this.items = duck.items;
        this.issueHeight = duck.issueHeight;
        this.rarity = duck.rarity;
        this.lvl = duck.lvl;
    }
}

export class Poison extends Schema {
    @type('number')
    damage: number;

    @type('number')
    rounds: number;

    @type(['number'])
    quantity: number[];

    constructor() {
        super();
        this.damage = 0;
        this.rounds = 0;
        this.quantity = [];
    }
}

export class GameplayPlayerSchema extends Schema implements GameplayPlayer {
    @type('string')
    id: string;

    @type('number')
    hp: number;

    @type('number')
    max_hp: number;

    @type(GameplayPlayerDuckSchema)
    duck: GameplayPlayerDuck;

    @type('boolean')
    signed: boolean;

    @type('string')
    farm: string;

    @type('uint8')
    turnsFrozen: number;

    @type('uint8')
    bonusShield: number;

    @type('uint8')
    cardTurnsFrozen: number;

    @type('uint8')
    healPerRound: number;

    @type({ map: 'number' })
    reduceEffect: { value: number; limitRounds: number };

    @type('number')
    bonusDamage: number;

    @type('number')
    bonusHeal: number;

    @type('number')
    damagePrevention: number;

    @type({ map: 'number' })
    ultimateFocus: { value: number; limitRounds: number };

    @type(Poison)
    poison: Poison;

    @type('boolean')
    enchantedProtection: boolean;

    constructor(address: string, farm: string, duck: GameplayPlayerDuck) {
        super();
        this.id = address;
        this.hp = BASE_HP;
        this.duck = new GameplayPlayerDuckSchema(duck);
        this.signed = false;
        this.turnsFrozen = 0;
        this.bonusShield = 0;
        this.cardTurnsFrozen = 0;
        this.healPerRound = 0;
        this.bonusDamage = 0;
        this.reduceEffect = { value: 1, limitRounds: 0 };
        this.damagePrevention = 0;
        this.farm = farm;
        this.hp += calculateBonusHp(duck);
        this.max_hp = this.hp;
        this.bonusHeal = 0;
        this.ultimateFocus = { value: 0, limitRounds: 0 };
        this.poison = new Poison();
        this.enchantedProtection = false;

        const pontuationFunctions = {
            PLR_BEAR: () => {
                this.bonusDamage += 1.5;
            },
            FIRE_SHIELD: () => {
                this.bonusShield += 5;
            },
            BORZOI: () => {
                this.healPerRound += 3;
            },
            PEACOCK: () => {
                this.bonusHeal += 3;
            },
            DEER: () => {
                this.reduceEffect = { value: 0.5, limitRounds: 3 };
            },
            LAMB: () => {
                this.enchantedProtection = true;
            },
        };

        duck.items.forEach((item) => {
            if (item in pontuationFunctions) {
                pontuationFunctions[item]();
            }
        });

        if (duck.achievements.a.length > 0) {
            this.bonusHeal += Math.round(((100 - duck.rarity) / 100) * 3 + 1) * Math.min(duck.achievements.a.length, 1);
        }
        this.bonusDamage += calculateBonusDamage(duck);
        this.damagePrevention += calculateDamagePrevention(duck);
    }
}

export class GameplayMoveSchema extends Schema implements GameplayMove {
    @type('string')
    key: string;

    @type({ map: GameplayActionSchema })
    actions: Map<string, GameplayAction>;

    @type('boolean')
    isFrozen: boolean;

    constructor(move: GameplayMove) {
        super();
        this.key = move.key;

        this.actions = new MapSchema<GameplayActionSchema>();

        move.actions.forEach((action, key) => {
            this.actions.set(key, new GameplayActionSchema(action));
        });

        this.isFrozen = move.isFrozen || false;
    }
}

export class GameplayPlayerMoveSchema extends Schema implements GameplayPlayerMove {
    @type([GameplayPlayerActionSchema])
    actions: GameplayPlayerAction[];

    @type('string')
    moveKey: string;

    @type('number')
    time: number;

    constructor(
        move: GameplayMove,
        turnState: GameplayTurnState = {
            selectedMove: null,
            targets: {
                [GameplayActionType.Attack]: [],
                [GameplayActionType.Defense]: [],
            },
        },
    ) {
        super();
        this.moveKey = turnState && turnState.selectedMove ? turnState.selectedMove.key : '';
        this.time = Date.now();
        this.actions = new ArraySchema<GameplayPlayerActionSchema>() as any;

        move.actions.forEach((action, actionType) => {
            this.actions.push(new GameplayPlayerActionSchema(actionType, turnState.targets[actionType]));
        });
    }
}

export class AvailableMovesSchema extends Schema {
    @type([GameplayMoveSchema])
    moves: ArraySchema<GameplayMoveSchema>;

    constructor(
        deck: CycledCollection<GameplayMove>,
        playerId: string,
        cardTurnsFrozen: number,
        prevRound: GameplayRoundSchema,
        performCrazinessResult: boolean,
    ) {
        super();
        this.moves = new ArraySchema<GameplayMoveSchema>();
        if (prevRound || performCrazinessResult) {
            const moveKey = prevRound.playersMoves.get(playerId)?.moveKey;
            if ((moveKey && moveKey !== 'dummy') || performCrazinessResult) {
                const prevRoundAvailableMoves = prevRound?.availableMoves.get(playerId)?.moves;
                const lastMoveIdx = prevRoundAvailableMoves?.findIndex(({ key }) => key === moveKey);

                if (!performCrazinessResult) {
                    prevRoundAvailableMoves?.forEach((move, idx) => {
                        if (idx !== lastMoveIdx) {
                            this.moves.push(new GameplayMoveSchema(move));
                        }
                    });
                }

                const valueCards = performCrazinessResult ? 3 : 1;
                deck.next(valueCards).forEach((move) => {
                    this.moves.push(new GameplayMoveSchema(move));
                });
            } else {
                const moves = prevRound?.availableMoves.get(playerId)?.moves;
                if (moves) {
                    moves.forEach((move) => {
                        this.moves.push(new GameplayMoveSchema(move));
                    });
                }
            }
        } else {
            deck.next(CARDS_PER_ROUND).forEach((move) => {
                this.moves.push(new GameplayMoveSchema(move));
            });
        }

        this.frozenCardCheck(cardTurnsFrozen);
    }

    private frozenCardCheck(cardTurnsFrozen) {
        const frozenMove = this.moves.find((move) => move.isFrozen === true);
        if (cardTurnsFrozen) {
            if (!frozenMove) {
                const moveToFreeze = this.moves[Math.floor(Math.random() * this.moves.length)];
                moveToFreeze.isFrozen = true;
            }
        } else {
            // eslint-disable-next-line no-lonely-if
            if (frozenMove) {
                const frozenMoveIdx = this.moves.findIndex((move) => move.isFrozen === true);

                frozenMove.isFrozen = false;
                this.moves[frozenMoveIdx] = frozenMove;
            }
        }
    }
}

export class GameplayRoundResultSchema extends Schema implements GameplayRoundResult {
    @type('string')
    Attack: string;

    @type('string')
    Defense: string;

    @type('string')
    Heal: string;

    @type('string')
    HealEnemy: string;

    constructor() {
        super();
        this.Attack = '';
        this.Defense = '';
        this.Heal = '';
        this.HealEnemy = '';
    }
}

export class GameplayRoundSchema extends Schema implements GameplayRound {
    @type('number')
    finishedAt: number | null;

    @type('number')
    startedAt: number | null;

    @type('number')
    finishIn: number;

    @type({ map: AvailableMovesSchema })
    availableMoves: Map<string, GameplayAvailableMoves> = new MapSchema<AvailableMovesSchema>() as any;

    @type({ map: GameplayPlayerMoveSchema })
    playersMoves: MapSchema<GameplayPlayerMoveSchema> = new MapSchema<GameplayPlayerMoveSchema>();

    @type({ map: GameplayRoundResultSchema })
    results: Map<string, GameplayRoundResult> = new MapSchema<GameplayRoundResult>();

    constructor() {
        super();
        this.finishedAt = null;
        this.startedAt = null;
        this.finishIn = 0;
    }
}

export default class FightGameplaySchema extends Schema implements Gameplay {
    @type('string')
    id: string;

    @type('uint8')
    currentRound: number;

    @type('number')
    finishedAt: number | null = null;

    @type({ map: GameplayPlayerSchema })
    players: Map<string, GameplayPlayer> = new MapSchema<GameplayPlayerSchema>();

    @type([GameplayRoundSchema])
    rounds = new ArraySchema<GameplayRoundSchema>() as any as GameplayRoundSchema[];

    @type('number')
    startedAt: number | null = null;

    @type('number')
    createdAt: number | null;

    @type('string')
    winner: string | null = null;

    constructor(matchId: string) {
        super();
        this.id = matchId;
        this.createdAt = Date.now();
        this.currentRound = 0;
    }
}
