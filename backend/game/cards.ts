import { GameplayActionType } from '$shared/enums';
import type { GameplayAction, GameplayMove, GameplayPlayerDuck } from '$shared/types';

type DuckGeneType = {
    genes: { [key: string]: number };
    generation: string;
};
export const MOVE_DUMMY: GameplayMove = {
    key: 'dummy',
    actions: new Map<string, GameplayAction>([[GameplayActionType.Dummy, {}]]),
};

const MOVES_CARDS: GameplayMove[] = [
    {
        key: 'Attack_Move',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 0, count: 2 }],
            [GameplayActionType.Defense, { count: 0 }],
        ]),
    },
    {
        key: 'Defense_Move',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 0, count: 1 }],
            [GameplayActionType.Defense, { count: 2 }],
        ]),
    },
    {
        key: 'Heal_Move',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: -1, count: 1 }],
            [GameplayActionType.Defense, { count: 1 }],
            [GameplayActionType.Heal, { factor: 1 }],
        ]),
    },
    {
        key: 'Ultimate',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 0, count: 3 }],
            [GameplayActionType.Defense, { count: 1 }],
        ]),
    },
    {
        key: 'Swirl',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 0, count: 3 }],
            [GameplayActionType.Defense, { count: 0 }],
        ]),
    },
    {
        key: 'Double-Hit',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 1, count: 2 }],
            [GameplayActionType.Defense, { count: 0 }],
        ]),
    },
    {
        key: 'Sniper',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 4, count: 1 }],
            [GameplayActionType.Defense, { count: 0 }],
        ]),
    },
    {
        key: 'Berserk',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 2, count: 2 }],
            [GameplayActionType.Heal, { factor: -1 }],
            [GameplayActionType.Defense, { count: 0 }],
        ]),
    },
    {
        key: 'Hit_And_Run',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 2, count: 1 }],
            [GameplayActionType.Defense, { count: 2 }],
        ]),
    },
    {
        key: 'Defender',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 2, count: 1 }],
            [GameplayActionType.Defense, { count: 1 }],
            [GameplayActionType.Heal, { factor: 2 }],
        ]),
    },
    {
        key: 'Balance_Stance',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 1, count: 2 }],
            [GameplayActionType.Defense, { count: 1 }],
        ]),
    },
    {
        key: 'Average',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 0.25, count: 3 }],
            [GameplayActionType.Heal, { factor: 2 }],
            [GameplayActionType.Defense, { count: 0 }],
        ]),
    },
    {
        key: 'Reflector',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 1, count: 1 }],
            [GameplayActionType.Reflect, { factor: 5 }],
            [GameplayActionType.Defense, { count: 0 }],
        ]),
    },
    {
        key: 'Stone_Wall',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: -1, count: 1 }],
            [GameplayActionType.Defense, { count: 2 }],
            [GameplayActionType.Heal, { factor: 1 }],
        ]),
    },
    {
        key: 'Safe_Is_Priority',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: -1, count: 1 }],
            [GameplayActionType.Defense, { count: 2 }],
            [GameplayActionType.Heal, { factor: 2 }],
            [GameplayActionType.HealEnemy, { factor: 1 }],
        ]),
    },
    {
        key: 'Perfect_Balance',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 1, count: 1 }],
            [GameplayActionType.Defense, { count: 1 }],
            [GameplayActionType.Heal, { factor: 1 }],
        ]),
    },
    {
        key: 'Fortress',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: -1, count: 1 }],
            [GameplayActionType.Defense, { count: 2 }],
            [GameplayActionType.Heal, { factor: 2 }],
        ]),
    },
    {
        key: 'Love',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 0, count: 2 }],
            [GameplayActionType.Defense, { count: 2 }],
            [GameplayActionType.Heal, { factor: 1 }],
            [GameplayActionType.HealEnemy, { factor: 1 }],
            [GameplayActionType.Love, { factor: 1 }],
        ]),
    },
    {
        key: 'Mega_Heal',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 0, count: 1 }],
            [GameplayActionType.Defense, { count: 1 }],
            [GameplayActionType.Heal, { factor: 3 }],
            [GameplayActionType.HealEnemy, { factor: 1 }],
        ]),
    },
    {
        key: 'Sharp_Wall',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 0, count: 1 }],
            [GameplayActionType.Defense, { count: 3 }],
        ]),
    },

    {
        key: 'Pioneer',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 1, count: 3 }],
            [GameplayActionType.Defense, { count: 1 }],
        ]),
    },
    {
        key: 'Last_Train',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 1, count: 2 }],
            [GameplayActionType.Defense, { count: 1 }],
        ]),
    },
    {
        key: 'Billionaire_Boys_Club',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 3, count: 1 }],
            [GameplayActionType.Defense, { count: 1 }],
        ]),
    },
    {
        key: 'Anniversary_Duck',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 1, count: 2 }],
            [GameplayActionType.Defense, { count: 2 }],
        ]),
    },
    {
        key: 'Colored_Anniversary',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 0, count: 2 }],
            [GameplayActionType.Defense, { count: 2 }],
            [GameplayActionType.Heal, { factor: 1 }],
        ]),
    },
    {
        key: 'High_five',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 1, count: 2 }],
            [GameplayActionType.Defense, { count: 2 }],
            [GameplayActionType.Heal, { factor: 1 }],
        ]),
    },
    {
        key: 'Rarity_Destroyer',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 2, count: 3 }],
            [GameplayActionType.Heal, { factor: -1 }],
            [GameplayActionType.Defense, { count: 0 }],
        ]),
    },
    {
        key: 'One_Step_From_Jackpot',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Heal, { factor: 6 }],
            [GameplayActionType.Defense, { count: 1 }],
        ]),
    },
    {
        key: 'DNA_Guard',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Defense, { count: 3 }],
            [GameplayActionType.Heal, { factor: 1 }],
        ]),
    },
    {
        key: 'The_first_duck_ever',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 0, count: 3 }],
            [GameplayActionType.Defense, { count: 3 }],
        ]),
    },
    {
        key: 'The_first_duck_its_genotype',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 0, count: 3 }],
            [GameplayActionType.Defense, { count: 3 }],
        ]),
    },
    {
        key: 'The_first_duck_its_generation',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 0, count: 3 }],
            [GameplayActionType.Defense, { count: 3 }],
        ]),
    },
    {
        key: 'Xmas_rage',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Freeze, { factor: 2 }],
            [GameplayActionType.Defense, { count: 0 }],
        ]),
    },
    {
        key: 'Grown_up',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 2, count: 2 }],
            [GameplayActionType.Defense, { count: 0 }],
        ]),
    },
    {
        key: 'Valentine',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Defense, { count: 0 }],
            [GameplayActionType.Deflect, {}],
        ]),
    },
    {
        key: 'Xmas_hat',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Freeze, { factor: 1 }],
            [GameplayActionType.Attack, { factor: 0, count: 1 }],
            [GameplayActionType.Defense, { count: 1 }],
        ]),
    },
    {
        key: 'Magic_Cape',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 0, count: 3 }],
            [GameplayActionType.Defense, { count: 3 }],
            [GameplayActionType.Heal, { factor: 3 }],
        ]),
    },
    {
        key: 'Quacker_Hat',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 1, count: 2 }],
            [GameplayActionType.Defense, { count: 0 }],
            [GameplayActionType.Bonus_Shield, { factor: 3, count: 3 }],
        ]),
    },
    {
        key: 'Lady_Power',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: -0.5, count: 2 }],
            [GameplayActionType.Piercing_Attack, {}],
            [GameplayActionType.Defense, { count: 1 }],
        ]),
    },
    {
        key: 'Nunchaku',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Attack, { factor: 0, count: 2 }],
            [GameplayActionType.Piercing_Attack, {}],
            [GameplayActionType.Defense, { count: 1 }],
            [GameplayActionType.Reflect, { factor: 3 }],
            [GameplayActionType.Heal, { factor: 2 }],
        ]),
    },
    {
        key: 'Snowman',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Defense, { count: 1 }],
            [GameplayActionType.Freeze_Card, { factor: 3 }],
        ]),
    },
    {
        key: 'Zen_Wisdom',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Defense, { count: 1 }],
            [GameplayActionType.Attack, { factor: 0, count: 0 }],
            [GameplayActionType.Over_Heal, { factor: 4 }],
        ]),
    },
    {
        key: 'Craziness',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Defense, { count: 1 }],
            [GameplayActionType.Attack, { factor: 0, count: 2 }],
            [GameplayActionType.Heal, { factor: 3 }],
            [GameplayActionType.Craziness, { factor: 1 }],
        ]),
    },
    {
        key: 'Noise_Cancellation',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Defense, { count: 1 }],
            [GameplayActionType.Attack, { factor: 0, count: 1 }],
            [GameplayActionType.Ultimate_Focus, { factor: 1 }],
        ]),
    },
    {
        key: 'Black_Hole',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Defense, { count: 1 }],
            [GameplayActionType.Attack, { factor: 0, count: 3 }],
            [GameplayActionType.Heal_Percentage, { factor: 1 }],
        ]),
    },
    {
        key: 'Nerd_Attack',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Defense, { count: 2 }],
            [GameplayActionType.Attack, { factor: 0, count: 2 }],
            [GameplayActionType.Reverse_Enemy_Actions, { factor: 1 }],
        ]),
    },
    {
        key: 'Halloween_Elixir',
        actions: new Map<string, GameplayAction>([
            [GameplayActionType.Defense, { count: 0 }],
            [GameplayActionType.Attack, { factor: 0, count: 0 }],
            [GameplayActionType.Poison, { factor: 1 }],
        ]),
    },
];
const MOVES_CARDS_MAP: { [key: string]: GameplayMove } = MOVES_CARDS.reduce((acc, move) => {
    // eslint-disable-next-line no-param-reassign
    acc[move.key] = move;
    return acc;
}, {} as any);

type GeneKey = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'K' | 'L' | 'M' | 'N' | 'O' | 'T' | 'Z';

const GENE_SPEC_MOVES: {
    [key: string]: { [key in GeneKey]?: number } & { generation?: string; achievement?: string; item?: string };
} = {
    'Swirl': { A: 1 },
    'Double-Hit': { B: 1 },
    'Sniper': { C: 1 },
    'Berserk': { D: 1 },
    'Hit_And_Run': { E: 1 },
    'Defender': { F: 1 },
    'Balance_Stance': { G: 1 },
    'Average': { H: 1 },
    'Reflector': { I: 1 },
    'Lady_Power': { K: 1 },
    'Xmas_hat': { T: 1 },
    'Zen_Wisdom': { L: 1 },
    'Craziness': { M: 1 },
    'Noise_Cancellation': { N: 1 },
    'Black_Hole': { O: 1 },
    'Nerd_Attack': { Z: 1 },

    'Stone_Wall': { generation: 'G' },
    'Safe_Is_Priority': { generation: 'H' },
    'Perfect_Balance': { generation: 'I' },
    'Fortress': { generation: 'K' },
    'Love': { generation: 'L' },
    'Mega_Heal': { generation: 'M' },
    'Sharp_Wall': { generation: 'N' },
    'Nunchaku': { generation: 'O' },

    'Pioneer': { achievement: 'pioneer' },
    'Last_Train': { achievement: 'lasttrain' },
    'Billionaire_Boys_Club': { achievement: '1000waves' },
    'Anniversary_Duck': { achievement: 'total100' },
    'Colored_Anniversary': { achievement: 'color100' },
    'High_five': { achievement: 'multigen' },
    'Rarity_Destroyer': { achievement: 'destroyer' },
    'One_Step_From_Jackpot': { achievement: 'onestep' },
    'DNA_Guard': { achievement: 'guard' },
    'The_first_duck_ever': { achievement: 'first' },
    'The_first_duck_its_genotype': { achievement: 'genotype1' },
    'The_first_duck_its_generation': { achievement: 'generation1' },
    'Xmas_rage': { achievement: 'xmasrage' },
    'Grown_up': { achievement: 'grownup' },
    'Valentine': { achievement: 'valentine' },
    'Halloween_Elixir': { achievement: 'hween23' },

    'Magic_Cape': { item: 'CAPE' },
    'Quacker_Hat': { item: 'HAT' },
    'Snowman': { item: 'SNOWMAN' },
};

const BASIC_MOVES = MOVES_CARDS.filter(({ key }) => !GENE_SPEC_MOVES.hasOwnProperty(key));

const getDuckGenes = (duck: GameplayPlayerDuck): { [key: string]: number } =>
    duck.name
        .split('-')[1]
        .split('')
        .reduce((acc, gene) => {
            // eslint-disable-next-line no-param-reassign
            if (!acc[gene]) acc[gene] = 0;
            // eslint-disable-next-line no-param-reassign
            acc[gene] += 1;
            return acc;
        }, {} as any);
const getDuckGeneration = (duck: GameplayPlayerDuck): string => duck.name.split('-')[2][0];

export const getCardsByGene = (duck: GameplayPlayerDuck): GameplayMove[] => {
    const duckGene: DuckGeneType = {
        genes: getDuckGenes(duck),
        generation: getDuckGeneration(duck),
    };
    const specMoves =
        duckGene.generation === 'J'
            ? Object.entries(GENE_SPEC_MOVES)
                  .filter(
                      ([, rule]) =>
                          Object.entries(rule).some(([geneKey]) => geneKey !== 'achievement') ||
                          duck.achievements?.a?.some((achievement) => rule.achievement === achievement) ||
                          duck.items?.some((item) => rule.item?.toLowerCase() === item.toLowerCase()),
                  )
                  .map(([key]) => MOVES_CARDS_MAP[key])
            : Object.entries(GENE_SPEC_MOVES)
                  .filter(
                      ([, rule]) =>
                          Object.entries(rule).some(([geneKey, count]) => duckGene.genes[geneKey] >= Number(count)) ||
                          (rule.generation ? duckGene.generation === rule.generation : false) ||
                          duck.achievements.a?.some((achievement) => rule.achievement === achievement) ||
                          duck.items?.some((item) => rule.item?.toLowerCase() === item.toLowerCase()),
                  )
                  .map(([key]) => MOVES_CARDS_MAP[key]);
    return [...BASIC_MOVES, ...specMoves];
};
