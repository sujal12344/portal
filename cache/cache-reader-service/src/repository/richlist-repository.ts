import RichListModel from '../../../cache-common/models/richlist';
import { RichList } from '../types/richlist';
import { when } from '../utils/aggregate-helpers';

const richlistRespository = {
    getRichlists: async (addressIds: string[] = []): Promise<RichList[]> => {
        const richlists: RichList[] = await RichListModel.aggregate([
            ...when(addressIds.length > 0, { $match: { address: { $in: addressIds as any } } }),
        ]);
        return richlists;
    },

    getExcludeds: async (): Promise<RichList[]> => {
        const richlists: RichList[] = await RichListModel.find({ excluded: true });
        return richlists;
    },
};

export default richlistRespository;
