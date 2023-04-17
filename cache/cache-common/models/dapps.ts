import { model, Schema } from 'mongoose';

export interface Dapp {
    address: string;
    name: string;
    issuer?: boolean;
    locker: boolean;
}

const { Types } = Schema;

const dappSchema = new Schema<Dapp>({
    address: { type: Types.String, required: true, index: true },
    name: { type: Types.String, required: true, index: true },
    issuer: { type: Types.Boolean, required: false },
    locker: { type: Types.Boolean, required: false },
});

const DappModel = model<Dapp>('Dapp', dappSchema, 'dapps');

export default DappModel;
