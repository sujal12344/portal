import type { Gameplay } from '$shared/types';

export interface IMatchType {
    _id: string;
    gameId: string;
    match: Gameplay;
    winnerEarned: number;
    _gv: number;
}
