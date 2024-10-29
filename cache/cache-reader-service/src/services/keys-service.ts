import { configService } from '../../../cache-common/ConfigService';
import { OneContractStateKeyModel } from '../../../cache-common/models';

import type { ContractData } from '../types';

const PROJECTION = { _id: 0, key: 1, type: 1, value: 1 } as const;

class KeysService {
    getByKey<T extends ContractData>(contract: string, key: string | Array<string>): Promise<T> {
        return OneContractStateKeyModel.findOne({ contract: contract, key: key }, PROJECTION).lean().exec() as any;
    }

    getByKeys<T extends ContractData>(contract: string, keys: string | Array<string>): Promise<T[]> {
        return OneContractStateKeyModel.find(
            { contract: contract, key: { $in: keys instanceof Array ? keys : [keys] } },
            PROJECTION,
        )
            .lean()
            .exec() as any;
    }

    getMatches(contract: string, matches: string) {
        const filter: any = { contract, key: { $regex: matches } };
        const matchesParts = matches.split('_');
        const existingSuffixes = configService.getPossibleSuffixValues().filter((suffix) => {
            return matchesParts.indexOf(suffix) !== -1;
        });
        if (existingSuffixes.length > 0) {
            filter.suffixes = {
                $all: existingSuffixes,
            };
        }
        return OneContractStateKeyModel.find(filter, PROJECTION).lean().exec();
    }

    async getFullState(contract: string) {
        return OneContractStateKeyModel.find({ contract: contract }, PROJECTION).lean().exec();
    }
}

const keysService = new KeysService();

export default keysService;
