import { TLocation, TUserLocation, TUserLocationMeta } from './config/types';
import { getPreciseDistance } from './domain/locations';
import cheatsRepository from './repository/cheats';
import userLocationsRepository from './repository/user-locations';

enum TIME_DIFF_TYPES {
    'last' = 'Last',
    'oneMinute' = '1m',
    'threeMinutes' = '3m',
    'fiveMinutes' = '5m',
    'tenMinutes' = '10m',
    'thirtyMinutes' = '30m',
}

const TIME_DIFFS_FOR_DISTANCES = {
    [TIME_DIFF_TYPES.last]: 0,
    [TIME_DIFF_TYPES.oneMinute]: 60 * 1000,
    [TIME_DIFF_TYPES.threeMinutes]: 3 * 60 * 1000,
    [TIME_DIFF_TYPES.fiveMinutes]: 5 * 60 * 1000,
    [TIME_DIFF_TYPES.tenMinutes]: 10 * 60 * 1000,
    [TIME_DIFF_TYPES.thirtyMinutes]: 30 * 60 * 1000,
};

type SpeedsDictionary = {
    [key in TIME_DIFF_TYPES]?: {
        distancesSum: number;
        start: Date | null;
        end: Date | null;
        points: number;
        averageSpeed: number;
        locations: Array<TLocation>;
    };
};

class CheatsDetectionService {
    static generateDistancesDictionaries() {
        return Object.keys(TIME_DIFF_TYPES).reduce((acc: SpeedsDictionary, key) => {
            acc[TIME_DIFF_TYPES[key]] = {
                distancesSum: 0,
                start: null,
                end: null,
                points: 0,
                averageSpeed: -1,
                locations: [],
            };
            return acc;
        }, {});
    }

    static mathMode(numbers: number[]) {
        const modes = [];
        const count = [];
        let maxIndex = 0;

        for (let i = 0; i < numbers.length; i += 1) {
            const number = numbers[i];
            count[number] = (count[number] || 0) + 1;
            if (count[number] > maxIndex) {
                maxIndex = count[number];
            }
        }

        for (const i in count) {
            if (count[i] === maxIndex) {
                modes.push(Number(i));
            }
        }

        return modes[0];
    }

    addDistanceToDictionary(
        dictionary: SpeedsDictionary,
        keys: Array<TIME_DIFF_TYPES>,
        distance: number,
        location: TUserLocation,
    ) {
        return keys.reduce((acc, key) => {
            acc[key].distancesSum += distance;
            acc[key].points++;
            if (acc[key].start === null || location.createdAt.getTime() < acc[key].start.getTime()) {
                acc[key].start = location.createdAt;
            }
            if (acc[key].end === null || location.createdAt.getTime() > acc[key].end.getTime()) {
                acc[key].end = location.createdAt;
            }
            acc[key].locations.push(location.location);
            return acc;
        }, dictionary);
    }

    static getMetaPlaceholder() {
        return { speed30m: 0 };
    }

    async calculateSpeed(processingLocation: TUserLocation) {
        const locationCreatedAt = new Date(processingLocation.createdAt);
        const timeStart = new Date(locationCreatedAt.getTime() - TIME_DIFFS_FOR_DISTANCES['30m']);
        const locationsInLast30Minutes = await userLocationsRepository.getUserLocationsFromTime(
            processingLocation.address,
            processingLocation.deviceId,
            timeStart,
            locationCreatedAt,
        );

        const meta: TUserLocationMeta = CheatsDetectionService.getMetaPlaceholder();
        let totalDistances = CheatsDetectionService.generateDistancesDictionaries();

        let prevLocation = locationsInLast30Minutes.length > 1 ? locationsInLast30Minutes[1] : processingLocation;
        locationsInLast30Minutes.forEach((location, index) => {
            const locationCreatedAt = new Date(location.createdAt);
            const timeDiff = new Date(processingLocation.createdAt).getTime() - locationCreatedAt.getTime();
            const distance = getPreciseDistance(prevLocation, location);

            if (index === 0) {
                totalDistances = this.addDistanceToDictionary(
                    totalDistances,
                    [
                        TIME_DIFF_TYPES.last,
                        TIME_DIFF_TYPES.oneMinute,
                        TIME_DIFF_TYPES.threeMinutes,
                        TIME_DIFF_TYPES.fiveMinutes,
                        TIME_DIFF_TYPES.tenMinutes,
                        TIME_DIFF_TYPES.thirtyMinutes,
                    ],
                    distance,
                    location,
                );
            } else if (timeDiff <= TIME_DIFFS_FOR_DISTANCES[TIME_DIFF_TYPES.oneMinute]) {
                totalDistances = this.addDistanceToDictionary(
                    totalDistances,
                    [
                        TIME_DIFF_TYPES.oneMinute,
                        TIME_DIFF_TYPES.threeMinutes,
                        TIME_DIFF_TYPES.fiveMinutes,
                        TIME_DIFF_TYPES.tenMinutes,
                        TIME_DIFF_TYPES.thirtyMinutes,
                    ],
                    distance,
                    location,
                );
            } else if (timeDiff <= TIME_DIFFS_FOR_DISTANCES[TIME_DIFF_TYPES.threeMinutes]) {
                totalDistances = this.addDistanceToDictionary(
                    totalDistances,
                    [
                        TIME_DIFF_TYPES.threeMinutes,
                        TIME_DIFF_TYPES.fiveMinutes,
                        TIME_DIFF_TYPES.tenMinutes,
                        TIME_DIFF_TYPES.thirtyMinutes,
                    ],
                    distance,
                    location,
                );
            } else if (timeDiff <= TIME_DIFFS_FOR_DISTANCES[TIME_DIFF_TYPES.fiveMinutes]) {
                totalDistances = this.addDistanceToDictionary(
                    totalDistances,
                    [TIME_DIFF_TYPES.fiveMinutes, TIME_DIFF_TYPES.tenMinutes, TIME_DIFF_TYPES.thirtyMinutes],
                    distance,
                    location,
                );
            } else if (timeDiff <= TIME_DIFFS_FOR_DISTANCES[TIME_DIFF_TYPES.tenMinutes]) {
                totalDistances = this.addDistanceToDictionary(
                    totalDistances,
                    [TIME_DIFF_TYPES.tenMinutes, TIME_DIFF_TYPES.thirtyMinutes],
                    distance,
                    location,
                );
            } else if (timeDiff <= TIME_DIFFS_FOR_DISTANCES[TIME_DIFF_TYPES.thirtyMinutes]) {
                totalDistances = this.addDistanceToDictionary(
                    totalDistances,
                    [TIME_DIFF_TYPES.thirtyMinutes],
                    distance,
                    location,
                );
            }
            prevLocation = location;
        });
        // distancesSum: 0, start: null, end: null, speeds: []
        const key = TIME_DIFF_TYPES.thirtyMinutes;
        const dateDiffInSeconds = (totalDistances[key].end.getTime() - totalDistances[key].start.getTime()) / 1000;
        totalDistances[key].averageSpeed = totalDistances[key].distancesSum / 1000 / (dateDiffInSeconds / 60 / 60); // in km/h

        meta[`speed${key}`] = totalDistances[key].averageSpeed;
        await userLocationsRepository.setMetaForUserLocation(processingLocation._id, meta);
    }

    async isAddressSubmittedCheater(address: string) {
        return cheatsRepository.isAddressSubmittedCheater(address);
    }

    async canAddressPlay(address: string) {
        const cheatByAddress = await cheatsRepository.getSubmittedCheatByAddress(address);

        return cheatByAddress === null || cheatByAddress.onTrial === true;
    }
}

const cheatsDetectionService = new CheatsDetectionService();
export default cheatsDetectionService;
