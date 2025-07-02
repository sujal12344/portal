import apiService from './ApiService';
import boosterRepository from './repository/boosters';

export const GingerbreadDucksRadius = 1000;

export class BoostersService {
    async getUserBoosters(address: string) {
        const data = await apiService.getUserBoosters(address);

        return data;
    }

    async doesUserHaveActiveGingerbread(address: string): Promise<boolean> {
        const data = await boosterRepository.getActiveGingerbread({ owner: address });
        return !!data;
    }
}

const boostersService = new BoostersService();
export default boostersService;
