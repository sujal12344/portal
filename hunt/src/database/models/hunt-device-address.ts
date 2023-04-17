import { model, Schema } from 'mongoose';

import { IDeviceAddress } from '../../config/types';

const deviceAddressSchema = new Schema<IDeviceAddress>({
    userAddress: { type: String, required: true, index: true },
    deviceId: { type: String, required: true, index: true },
});

const deviceAddressModel = model<IDeviceAddress>('hunt-device-address', deviceAddressSchema);

export default deviceAddressModel;
