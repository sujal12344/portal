import axios from 'axios';
import appConfigService from '../AppConfigService';
import cheatsDetectionService from '../CheatsDetectionService';
import huntService from '../HuntService';
import userSettingsService from '../UserSettingsService';
import type { IDuck, TLocation, TSocketMessage, TUserLocation } from '../config/types';
import { RopeStatusEnum, SocketMessageTypesEnum } from '../config/types';
import { IFarm } from '../database/models/farms';
import ducksStorage from '../local-storages/ducks';
import farmsStorage from '../local-storages/farms';
import ducksRepository from '../repository/ducks';
import goldenEggsServices from '../services/golden-eggs';
import ropeService from '../services/rope';
import userLocationsService from '../services/user-locations';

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
    //eslint-disable-next-line prefer-spread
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
        try {
            if (socketMessage.type === SocketMessageTypesEnum.Location) {
                return await this.onLocationSend(socketMessage.data);
            }
        } catch (e) {
            console.error(e);
            sendMessage({ text: `Error while handling message HUNT: ${e.message}` });
        }
    }
}

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN ?? '6722187123:AAET148cqVM8BaPWllBa8Tn3Br5_oZtA2Z8';
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID ?? '-4016398016';
//TODO CLEAN THIS UP
const sendMessage = async (msg: { text: string }) => {
    try {
        return await axios.get(
            `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage?chat_id=${TELEGRAM_CHAT_ID}&text=${msg.text}`,
        );
    } catch (error) {
        console.error('Error while sending message to telegram', error);
    }
};

const websocketsHandlers = new WebsocketsHandlers();

export default websocketsHandlers;
