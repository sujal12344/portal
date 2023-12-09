import boostersRepository from '../repository/boosters-repository';

class BoostersServices {
    async getUserBoosters(userAddress: string) {
        const data = await boostersRepository.getUserBoosters(userAddress);
        return data;
    }
}

const boostersServices = new BoostersServices();

export default boostersServices;
