import { GameplayActionTarget, GameplayActionType } from '$shared/enums';
import { MAX_ROUND } from '$shared/constants';
import { shuffle } from '$shared/utils';

import FightRoom from './FightRoom';
import MarketplaceModel from './models/marketplace';

// const COOL_DUCKS = new CycledCollection<GameplayPlayerDuck>([
//     { name: 'DUCK-AAAAAAAA-GL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-AAAAAAAA-HL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-BBBBBBBB-GL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-AAAABBBB-HL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-AADDCCCC-IL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-CCCCCCCC-GL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-AAAACCCC-HL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-AAAABBBB-IL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-DDDDDDDD-GL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-EEEEEEEE-GL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-FFFFFFFF-GL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-GGGGGGGG-GL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-HHHHHHHH-GL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-HHHHHHHH-GL', achievements: { a: [], n: 0 } },
// ])
// const COOL_DUCKS: Array<GameplayPlayerDuck> =[
//     { name: 'DUCK-AAAAAAAA-GL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-BBBBBBBB-GL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-CCCCCCCC-GL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-DDDDDDDD-GL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-EEEEEEEE-GL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-FFFFFFFF-GL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-GGGGGGGG-GL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-HHHHHHHH-GL', achievements: { a: [], n: 0 } },
// ]
// const GENERATION_DUCKS: Array<GameplayPlayerDuck> = [
//     { name: 'DUCK-AAAAAAAA-GL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-AAAAAAAA-HL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-AAAAAAAA-IL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-AAAAAAAA-KL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-AAAAAAAA-LL', achievements: { a: [], n: 0 } },
//     { name: 'DUCK-AAAAAAAA-ML', achievements: { a: [], n: 0 } },
// ]
// const ACHIEVEMENT_DUCKS: Array<GameplayPlayerDuck> = [
//     { name: 'DUCK-AAAAAAAA-GL', achievements: { a: [], n: 0 } },
// ]

const MATCHES_COUNT = 10000;
// eslint-disable-next-line import/prefer-default-export
export async function balanceTest() {
    console.time(`BALANCE_TEST_${MATCHES_COUNT}`);
    const gStats = { wins: 0, draw: 0, drawTimeout: 0 };
    const marketplace = await MarketplaceModel.getFromCache();
    const achievementsSet = new Set<string>();
    marketplace.forEach(({ achievements }) => {
        achievements.a.forEach((a) => achievementsSet.add(a));
    });
    console.log(Array.from(achievementsSet));
    //    const ducks = new CycledCollection(marketplace);
    for (let i = 0; i < MATCHES_COUNT; i++) {
        if (i % 150 === 0) {
            console.log('PROGRESS: ', (i / MATCHES_COUNT) * 100);
        }
        const room = new FightRoom();
        await room.onCreate({ isTestRoom: true, fightId: '61367321fdbba8be59b18e34' });
        // room.availableDucks = COOL_DUCKS.next(1).concat({ name: 'DUCK-AAAABBBB-HL', achievements: { a: [], n: 0 } })
        // room.availableDucks = ducks.next(2) as any
        for (let j = 0; j < 2; j++) {
            // await PlayerModel.FindOrCreate(`PLAYER_${i + j + 1}_${j}`)
            await room.onJoin({ sessionId: `PLAYER_SESS_${i * 10 + j + 1}_${j}` } as any, {
                address: `PLAYER_${i + j + 1}_${j}`,
            });
        }

        while (!room.state.winner) {
            for (let j = 0; j < 2; j++) {
                const playerSessId = `PLAYER_SESS_${i * 10 + j + 1}_${j}`;
                const [playerMove] = room.state.rounds[room.state.currentRound].availableMoves.get(playerSessId).moves;
                const turnState = {
                    selectedMove: null,
                    targets: {
                        [GameplayActionType.Attack]: [],
                        [GameplayActionType.Defense]: [],
                    },
                };
                turnState.selectedMove = (playerMove as any).toJSON();
                if (playerMove.actions.has(GameplayActionType.Attack)) {
                    const { count } = playerMove.actions.get(GameplayActionType.Attack);
                    turnState.targets[GameplayActionType.Attack] = shuffle([
                        GameplayActionTarget.Up,
                        GameplayActionTarget.Mid,
                        GameplayActionTarget.Down,
                    ]).slice(-count);
                }
                if (playerMove.actions.has(GameplayActionType.Defense)) {
                    const { count } = playerMove.actions.get(GameplayActionType.Defense);
                    turnState.targets[GameplayActionType.Defense] = shuffle([
                        GameplayActionTarget.Up,
                        GameplayActionTarget.Mid,
                        GameplayActionTarget.Down,
                    ]).slice(-count);
                }

                room.makeTurnHandler({ sessionId: playerSessId } as any, turnState);
            }
        }
        // const [ p1, p2 ] = Array.from(room.state.players.entries())
        // const k = `${p1[1].duck.name}_X_${p2[1].duck.name}`
        // if (!gStats[k]) gStats[k] = { wins: 0, loses: 0, draw: 0 }
        // if (room.state.winner === 'NOBODY') {
        //     gStats[k]['draw'] += 1 //
        // } else {
        //     gStats[k][room.state.winner === p1[0] ? 'wins' : 'loses'] += 1
        // }

        if (room.state.winner === 'NOBODY') {
            gStats.draw += 1;
            if (room.state.currentRound >= MAX_ROUND) gStats.drawTimeout += 1;
        } else {
            gStats.wins += 1;
        }

        Array.from(room.state.players.entries()).forEach(([sessionId, player]) => {
            let dName = player.duck.name.slice(0, player.duck.name.length - 1).split('-') as any;
            dName[1] = ((gene) => {
                const set = new Set();
                gene.split('').forEach((genom) => {
                    set.add(genom);
                });
                return Array.from(set).sort().join('');
            })(dName[1]);
            dName = dName.join('-');
            if (!gStats[dName]) gStats[dName] = { wins: 0, loses: 0, draw: 0, matches: 0, winHP: [] };

            gStats[dName].matches += 1;

            if (room.state.winner === 'NOBODY') {
                gStats[dName].draw += 1;
            } else if (room.state.winner === sessionId) {
                gStats[dName].wins += 1;
                gStats[dName].winHP.push(player.hp);
            } else {
                gStats[dName].loses += 1;
            }
        });

        // console.log(room.state.winner, room.state.currentRound)
        // room.state.players.forEach(({ id, hp }) => console.log(`${id}, ${hp}`))
        if (!gStats[room.state.currentRound]) gStats[room.state.currentRound] = 0;
        gStats[room.state.currentRound]++;

        room['_dispose']();
    }
    // console.log(JSON.stringify(gStats, null, 2))
    // Object.keys(gStats).forEach((k) => {
    //     if (gStats[k].hasOwnProperty('wins')) {
    //         const b = gStats[k].loses + gStats[k].wins + gStats[k].draw
    //         console.log(k, gStats[k].wins / b * 100 + '%', gStats[k].loses / b * 100 + '%')
    //     }
    // })
    console.log(gStats);
    Object.keys(gStats)
        .map((k) => ({ ...gStats[k], k }))
        .sort((a, b) => b.matches - a.matches)
        .forEach((s) => {
            if (!s.winHP) return;
            // const drawHP = s.winHP.reduce((acc, hp) => {
            //     if (!acc[hp]) acc[hp] = 0
            //     acc[hp] += 1
            //     return acc
            // }, {})
            console.log(
                `${s.k}: wins: ${s.wins} (${Math.round((s.wins / s.matches) * 100)}%), loses: ${s.loses} (${Math.round(
                    (s.loses / s.matches) * 100,
                )}%) , draw: ${s.draw} (${Math.round((s.draw / s.matches) * 100)}%), matches: ${s.matches}`,
            );
        });
    console.timeEnd(`BALANCE_TEST_${MATCHES_COUNT}`);
}
