import type { TLocation } from '../config/types';

export type DeviceLocation = {
    deviceId: string;
    address: string;
    location: TLocation;
};
