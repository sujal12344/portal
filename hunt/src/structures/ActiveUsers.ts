import type { DeviceLocation } from '../types';

class ActiveUsers {
    protected current = 0;

    constructor(protected activeUsers: DeviceLocation[]) {}

    get length(): number {
        return this.activeUsers.length;
    }

    getNext({ avoidAddress, avoidDevice }: { avoidAddress?: string; avoidDevice?: string } = {}): DeviceLocation {
        if (this.current++ >= this.activeUsers.length) {
            this.current = 0;
        }

        const userLocation = this.activeUsers[this.current];

        if (userLocation?.address === avoidAddress || userLocation?.deviceId === avoidDevice) {
            return this.getNext({ avoidAddress, avoidDevice });
        }

        return userLocation;
    }
}

export default ActiveUsers;
