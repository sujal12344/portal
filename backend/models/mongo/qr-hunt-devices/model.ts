import { Schema } from 'mongoose';

import { QR_HUNT_EVENT } from '$shared/enums';
import { camelCase, unique } from '$shared/utils';

import type { QrHuntDevice, QrHuntDeviceModel } from './types';
import { cacheMongoose } from '../index';

const { Types } = Schema;

const QrHuntDeviceSchema = new Schema<QrHuntDevice, QrHuntDeviceModel>({
    deviceId: { type: Types.String, index: true, unique: true, required: true },
    userAddress: { type: Types.String, index: true, unique: true, sparse: true, trim: true },
    permissionlessCodes: [Types.String],
    consensusCodes: [Types.String],
    nftNycCodes: [Types.String],
});

QrHuntDeviceSchema.index({ deviceId: 1, userAddress: 1 }, { unique: true, sparse: true });

QrHuntDeviceSchema.statics.getRedeemedCodesByAddress = async function (
    this: QrHuntDeviceModel,
    address: addressId,
    eventType: QR_HUNT_EVENT,
): Promise<string[]> {
    const fieldName = camelCase(eventType);
    const userDevices = await this.find({ userAddress: address }).lean();

    const codes = userDevices?.reduce((res, device) => {
        if (device?.[`${fieldName}Codes`]) {
            return res.concat(device[`${fieldName}Codes`]);
        }

        return res;
    }, []);

    return unique(codes ?? []);
};

QrHuntDeviceSchema.statics.getRedeemedCodesByDevice = async function (
    this: QrHuntDeviceModel,
    deviceId: string,
    eventType: QR_HUNT_EVENT,
): Promise<string[]> {
    const fieldName = camelCase(eventType);
    const userDevices = await this.findOne({ deviceId }).lean();

    return userDevices?.[`${fieldName}Codes`] ?? [];
};

const qrHuntDeviceModel = cacheMongoose.model<QrHuntDevice, QrHuntDeviceModel>(
    'QrHuntDevice',
    QrHuntDeviceSchema,
    'qr-hunt-devices',
);

export default qrHuntDeviceModel;
