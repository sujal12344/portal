import { connection } from 'mongoose';
import { IFarm } from '../database/models/farms';

const farmRepository = {
    async getAll(): Promise<IFarm[]> {
        return connection.collection('farms').find({}).toArray() as unknown as IFarm[];
    },
};

export default farmRepository;
