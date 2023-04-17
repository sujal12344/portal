import * as geolib from 'geolib';

import { UNKNOWN_ADDRESS } from '../constants';
import { CheatReasonsEnum, TLocation, TUserLocation } from '../config/types';
import userLocationsRepository from '../repository/user-locations';
import cheatsRepository from '../repository/cheats';
import ActiveUsers from '../structures/ActiveUsers';
import sentryLoggerService from '../LoggerService';
import { measureTimeSpent } from '../utils';

class UserLocationsService {
    getLastActiveUsers = async (): Promise<ActiveUsers> => {
        const { start, logTime } = measureTimeSpent();
        start('[USER LOCATION SERVICE] Getting last active users...');
        const lastActiveUsers = await userLocationsRepository.getLastActiveUsers();
        logTime((spentTime) => [
            '[USER LOCATION SERVICE] Got',
            lastActiveUsers.length,
            'active users in',
            spentTime.total,
            'seconds',
        ]);

        return new ActiveUsers(lastActiveUsers);
    };

    getDuckOwnerLastLocationCached = async (ownerAddress: string): Promise<TLocation | null> => {
        const userLocation = await userLocationsRepository.getUserLastLocation(ownerAddress);
        if (userLocation && userLocation.location) {
            return userLocation.location;
        }
        return null;
    };

    saveUserLocation = async (userLocation: TUserLocation): Promise<void> => {
        if (userLocation.deviceId && !userLocation.address) {
            userLocation.address = UNKNOWN_ADDRESS;
        }
        if (userLocation.location.coordinates.length !== 2) {
            await cheatsRepository.createFromLocation(userLocation, CheatReasonsEnum.FakeLocation);
            return;
        }
        if (userLocation.location.coordinates[0] === 0 || userLocation.location.coordinates[1] === 0) {
            await cheatsRepository.createFromLocation(userLocation, CheatReasonsEnum.ZeroCoordinates);
            return;
        }
        const lastUserLocation = await userLocationsRepository.getUserLastLocation(
            userLocation.address,
            userLocation.deviceId,
        );
        if (lastUserLocation) {
            userLocation.distanceFromLast = geolib.getPreciseDistance(
                {
                    latitude: lastUserLocation.location.coordinates[1],
                    longitude: lastUserLocation.location.coordinates[0],
                },
                { latitude: userLocation.location.coordinates[1], longitude: userLocation.location.coordinates[0] },
            );

            userLocation.speed = geolib.getSpeed(
                {
                    latitude: lastUserLocation.location.coordinates[1],
                    longitude: lastUserLocation.location.coordinates[0],
                    time: lastUserLocation.createdAt.getTime(),
                },
                {
                    latitude: userLocation.location.coordinates[1],
                    longitude: userLocation.location.coordinates[0],
                    time: userLocation.createdAt.getTime(),
                },
            );
        } else {
            userLocation.distanceFromLast = 0;
            userLocation.speed = 0;
        }
        try {
            await userLocationsRepository.create(userLocation);
        } catch (e) {
            sentryLoggerService.captureException(e, {
                extra: {
                    message: 'Cannot save user location',
                    userLocation,
                },
            });
        }
    };
}

const userLocationsService = new UserLocationsService();

export default userLocationsService;
