import { IAnimalDetailsV2 } from './animals';
export interface APIJackpotResponse {
    data: IAnimalDetailsV2[];
    error: string | null;
}
