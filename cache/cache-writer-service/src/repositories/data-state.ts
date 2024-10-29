import OneContractStateKeyModel from '../../../cache-common/models/keys';
import type { IOneContractStateKey } from '../../../cache-common/types';

const dataStateRepository = {
    getByKeys: async (contract: string, ...keys: string[]): Promise<IOneContractStateKey[]> => {
        return OneContractStateKeyModel.find({ contract, key: { $in: keys } }).lean();
    },
};

export default dataStateRepository;
