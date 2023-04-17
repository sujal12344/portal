import type { IOneContractStateKey } from '../../../cache-common/types';
import OneContractStateKeyModel from '../../../cache-common/models/keys';

const dataStateRepository = {
    getByKeys: async (contract: string, ...keys: string[]): Promise<IOneContractStateKey[]> => {
        return OneContractStateKeyModel.find({ contract, key: { $in: keys } }).lean();
    },
};

export default dataStateRepository;
