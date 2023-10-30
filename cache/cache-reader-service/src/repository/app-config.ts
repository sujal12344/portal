import AppConfigModel from '../../../cache-common/models/app-configs';
import {
    CURRENT_HEIGHT_KEY,
    CURRENT_NFTS_HEIGHT_KEY,
    CURRENT_TXS_HEIGHT_KEY,
} from '../../../cache-common/constants/app-config';

const appConfigsRepository = {
    getHeights: async (): Promise<{ [key: string]: number }> => {
        const data = await AppConfigModel.find(
            {
                id: { $in: [CURRENT_HEIGHT_KEY, CURRENT_NFTS_HEIGHT_KEY, CURRENT_TXS_HEIGHT_KEY] },
            },
            {},
            { maxTimeMS: 1000 },
        ).exec();
        return data.reduce((acc, item) => {
            acc[item.name] = item.value;
            return acc;
        }, {});
    },
};

export default appConfigsRepository;
