export const SESSION_TTL = 7 * 24 * 60 * 60e3;
export const MAX_ROUND = 19;
export const CARDS_PER_ROUND = 3;
export const ROUND_DURATION = 23e3;
export const BASE_HP = 100;
export const BASE_POWER = 8;
export const SIGN_GAME_TIMEOUT = 60e3;
export const GAME_SIGN_PUBLIC_KEY = '2pQGgLpbQ59t7U1A8jrHevUACyUyNBPi2HyskEti9wux';

type GeneKey = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'K' | 'L' | 'M' | 'N' | 'O' | 'T' | 'Z';

export const GENE_SPEC_MOVES: {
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
