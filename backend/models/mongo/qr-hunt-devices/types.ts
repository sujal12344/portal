import { QR_HUNT_EVENT } from '$shared/enums';
import { Model } from 'mongoose';

export type QrHuntDevice = {
    deviceId: string;
    userAddress?: string;
    permissionlessCodes: string[];
    consensusCodes: string[];
    nftNycCodes: string[];
};

export type QrHuntDeviceModel = Model<QrHuntDevice> & {
    getRedeemedCodesByAddress(address: addressId, eventType: QR_HUNT_EVENT): Promise<string[]>;
    getRedeemedCodesByDevice(deviceId: string, eventType: QR_HUNT_EVENT): Promise<string[]>;
};
