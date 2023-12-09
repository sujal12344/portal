import type { IDuck, TUserLocation, TSocketMessage, TLocation } from '../config/types';
import { RopeStatusEnum, SocketMessageTypesEnum } from '../config/types';
import ducksRepository from '../repository/ducks';
import cheatsDetectionService from '../CheatsDetectionService';
import userLocationsService from '../services/user-locations';
import ropeService from '../services/rope';
import appConfigService from '../AppConfigService';
import huntService from '../HuntService';
import userSettingsService from '../UserSettingsService';
import goldenEggsServices from '../services/golden-eggs';
import ducksStorage from '../local-storages/ducks';
import farmsStorage from '../local-storages/farms';
import { IFarm } from '../database/models/farms';

type Egg = {
    id: string;
    location: TLocation;
    nearestLocations: Array<readonly [number, number]>;
    validTill: Date;
    catchable: boolean;
    own: boolean;
    ropeStatus: RopeStatusEnum;
    ropePrice: number;
    isFromRentalDuck: boolean;
    farm?: Pick<IFarm, 'title' | 'address' | 'imageUrl'>;
    isFreeze: boolean;
};

function arrayBufferToString(buffer: ArrayBuffer) {
    const arr = new Uint8Array(buffer);
    // @ts-ignore
    const str = String.fromCharCode.apply(String, arr);
    if (/[\u0080-\uffff]/.test(str)) {
        throw new Error('this string seems to contain (still encoded) multibytes');
    }
    return str;
}

class WebsocketsHandlers {
    private async onLocationSend(
        userLocation: TUserLocation,
    ): Promise<{ isBlocked: boolean; ducks: IDuck[]; eggs: Egg[] }> {
        userLocation.createdAt = new Date();

        if (userLocation.address) {
            const canPlay = await cheatsDetectionService.canAddressPlay(userLocation.address);
            if (!canPlay) {
                return {
                    isBlocked: true,
                    ducks: [],
                    eggs: [],
                };
            }
        }

        await userLocationsService.saveUserLocation(userLocation);

        const { userEggs, otherPlayerEggs } = await goldenEggsServices.getEggsForUser(userLocation.address, {
            filters: {
                $and: [
                    {
                        validTill: { $gt: new Date() },
                        opened: false,
                    },
                    { $or: [{ ropedByUserAddress: { $exists: false } }, { ropedByUserAddress: userLocation.address }] },
                ],
            },
            maxDistance: appConfigService.getOtherEggsMaxVisibleDistance(),
            limit: appConfigService.getOtherEggsMaxQuantity(),
        });

        const isRopeEnabledForUser = await huntService.isRopeEnabledForUser(
            userLocation.address,
            userLocation.deviceId,
        );
        const ropeOptions = await ropeService.getRopeOptions({
            userAddress: userLocation.address,
            ownerLastLocation: userLocation.location,
            isRopeEnabledForUser,
        });

        const eggsToShow = [
            ...userEggs.map((egg): Egg => {
                const duck = ducksStorage.get(egg.createdByDuckId);
                return {
                    ...egg,
                    id: egg.eggId,
                    nearestLocations: egg.virtualLocationsMultiPoint?.coordinates ?? [egg.location.coordinates],
                    catchable: true,
                    own: true,
                    isFromRentalDuck: !!duck.assetOwner,
                    isFreeze: !!egg.freezedBy,
                    ...ropeService.calcRopeStatusAndPrice(egg, ropeOptions),
                };
            }),
            ...otherPlayerEggs.map((egg): Egg => {
                const duck = ducksStorage.get(egg.createdByDuckId);
                const farm = farmsStorage.get(duck.owner);

                const result = {
                    ...egg,
                    id: egg.eggId,
                    nearestLocations: egg.virtualLocationsMultiPoint?.coordinates ?? [egg.location.coordinates],
                    catchable: true,
                    own: false,
                    isFromRentalDuck: false,
                    isFreeze: !!egg.freezedBy,
                    ...ropeService.calcRopeStatusAndPrice(egg, ropeOptions),
                } as Egg;

                if (farm) {
                    result.farm = {
                        title: farm.title,
                        address: farm.contract,
                        imageUrl: farm.cover,
                    };
                }

                return result;
            }),
        ];
        const user = { address: userLocation.address, deviceId: userLocation.deviceId };
        const userSettings = await userSettingsService.getUserSettings(user);
        let ducksToShow: IDuck[];
        if (!userSettings.showMyDucks) {
            ducksToShow = [];
        } else {
            const maxDistance = appConfigService.getOtherDucksNearbyVisibilityDistance();
            const ducksMaxQuantity = appConfigService.getOtherDucksNearbyMaxQuantity();
            const userDucks = ducksStorage.getOwnedByUser(userLocation.address);
            const nearbyDucks = await ducksRepository.getOtherDucksNearby(
                userLocation.address,
                userLocation.location,
                maxDistance,
                ducksMaxQuantity,
            );

            ducksToShow = [
                ...userDucks.map((duck) => {
                    return { ...duck, own: true };
                }),
                ...nearbyDucks.map((duck) => {
                    return { ...duck, own: false };
                }),
            ];
        }

        return {
            isBlocked: false,
            ducks: ducksToShow,
            eggs: eggsToShow.map((egg) => {
                const {
                    id,
                    location,
                    nearestLocations,
                    validTill,
                    catchable,
                    own,
                    ropeStatus,
                    ropePrice,
                    isFromRentalDuck,
                    isFreeze,
                    farm,
                } = egg;

                return {
                    id,
                    location,
                    nearestLocations,
                    validTill,
                    catchable,
                    own,
                    ropeStatus,
                    ropePrice,
                    isFreeze,
                    isFromRentalDuck,
                    farm,
                };
            }),
        };
    }

    async handleMessage(message: ArrayBuffer) {
        const socketMessage: TSocketMessage = JSON.parse(arrayBufferToString(message));

        if (socketMessage.type === SocketMessageTypesEnum.Location) {
            return websocketsHandlers.onLocationSend(socketMessage.data);
        }
    }
}

const websocketsHandlers = new WebsocketsHandlers();

export default websocketsHandlers;
