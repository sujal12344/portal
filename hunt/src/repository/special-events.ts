import type { IHuntSpecialEvent } from '../config/types';
import { HuntSpecialEventsModel } from '../database/models';

const specialEventsRepository = {
    async getAll(): Promise<IHuntSpecialEvent[]> {
        return HuntSpecialEventsModel.find({}).lean();
    },
};

export default specialEventsRepository;
