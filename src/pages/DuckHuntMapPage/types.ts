import { BoosterType } from '$/types/hunt';

export interface Booster {
    type: BoosterType;
    bonus: string;
    picked?: boolean;
    id: string;
}
