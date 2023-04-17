import { Model, model, Schema } from 'mongoose';

import type { IOneContractStateKey } from '../types';

type IOneContractStateKeyModel = Model<IOneContractStateKey> & {
    markToDelete(address: string): Promise<any>;
    cacheBatch(elements: IOneContractStateKey[]): Promise<void>;
    purgeContract(address: string): Promise<any>;
};

const stateKeySchema = new Schema<IOneContractStateKey, IOneContractStateKeyModel>({
    contract: { type: String, required: true, index: true },
    key: { type: String, required: true, index: true },
    prefix: { type: String, required: true, index: true },
    suffixes: { type: [String], required: false, index: true },
    fullKey: { type: String, required: true, index: true, unique: true },
    type: { type: String, required: true },
    toDelete: { type: Boolean, required: true, index: true },
    value: { type: Schema.Types.Mixed },
});

stateKeySchema.index({ contract: 1, toDelete: 1 });

stateKeySchema.statics.markToDelete = async function (this: IOneContractStateKeyModel, address: string): Promise<any> {
    return OneContractStateKeyModel.updateMany({ contract: address }, { $set: { toDelete: true } }).exec();
};

stateKeySchema.statics.cacheBatch = function (this: IOneContractStateKeyModel, elements: IOneContractStateKey[]) {
    if (elements.length === 0) {
        return [];
    }

    const bulkOperations = this.collection.initializeUnorderedBulkOp();
    for (let element of elements) {
        bulkOperations.find({ fullKey: element.fullKey }).upsert().update({ $set: element });
    }

    return bulkOperations.execute({});
};

stateKeySchema.statics.purgeContract = async function (this: IOneContractStateKeyModel, address: string): Promise<any> {
    return OneContractStateKeyModel.deleteMany({
        contract: address,
        toDelete: true,
    }).exec();
};

const OneContractStateKeyModel = model<IOneContractStateKey, IOneContractStateKeyModel>('Keys', stateKeySchema);

export default OneContractStateKeyModel;
