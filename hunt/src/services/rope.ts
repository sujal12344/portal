import * as geolib from 'geolib';

import apiService from '../ApiService';
import appConfigService from '../AppConfigService';
import huntService from '../HuntService';
import PetsService from '../PetsService';
import rewardsService from '../RewardsService';
import { IGoldenEgg, RopeStatusEnum, TLocation } from '../config/types';
import huntDiscountsRepository from '../repository/hunt-discounts';
import { AuthorizationException } from '../structures/exceptions';
import goldenEggsServices from './golden-eggs';
import userLocationsService from './user-locations';
import { configService } from '../config/ConfigService';

interface RopeOptions {
    ownerLastLocation: TLocation;
    isRopeEnabledForUser: boolean;
    discount: number;
    ropeMaxPrice: number;
    ropeMaxDistance: number;
    ropeMinDistance: number;
}

interface RopeStatusAndPrice {
    ropeStatus: RopeStatusEnum;
    ropePrice: number;
    distance: number;
}

const DEFAULT_ROPE_STATUS_AND_PRICE: RopeStatusAndPrice = {
    ropeStatus: RopeStatusEnum.NotAvailable,
    ropePrice: 0,
    distance: 0,
};

const TURTLES_FARMING_DAPP_ADDRESS = configService.getValue('TURTLES_FARMING_DAPP_ADDRESS');

const isRopeEnabledForUser = async (
    userAddress: string | undefined,
    deviceId?: string | undefined,
): Promise<boolean> => {
    if (!userAddress || userAddress === 'unknown') {
        return false;
    }

    return rewardsService.canUserOpenEgg(userAddress, deviceId);
};

const increaseRopeSize = async (address: string): Promise<number> => {
    const petsPromise = PetsService.getPetsInHunt(address);
    const ducksPromise = apiService.getHuntDucks(address);
    const turtlesPromise = apiService.getFarmingTurtlesV2(address);

    const [pets, ducks, turtles] = await Promise.all([petsPromise, ducksPromise, turtlesPromise]);

    let increase = 0;
    const findEasterDuck = ducks && ducks.length > 0 && ducks.some((duck) => duck.name === 'DUCK-WWEASTER-JU');
    const findEasterTurtle =
        turtles &&
        turtles.length > 0 &&
        turtles.some(
            (turtle) =>
                turtle.name === 'TRTL-WWEASTER-JU' &&
                turtle.locks.some((lock) => lock.dApp === TURTLES_FARMING_DAPP_ADDRESS),
        );

    if (findEasterDuck || findEasterTurtle) increase += 100;

    const selectedPets = new Set(pets.map((pet) => pet.pet));
    if (selectedPets.has('ART-LAMB') && selectedPets.has('ART-BUNNY')) {
        increase += 100;
    }

    return increase;
};

const getRopeOptions = async (options: {
    userAddress: string;
    ownerLastLocation: TLocation;
    isRopeEnabledForUser: boolean;
}): Promise<RopeOptions> => {
    const ropeMaxPrice = appConfigService.getRopeMaxPrice();
    let ropeMaxDistance = appConfigService.getRopeMaxDistance();
    const ropeMinDistance = await appConfigService.getEggOpeningDistanceWithBoosts(options.userAddress);
    const discount = await huntDiscountsRepository.getRopeDiscount(options.userAddress);
    ropeMaxDistance += await increaseRopeSize(options.userAddress);

    return {
        ownerLastLocation: options.ownerLastLocation,
        isRopeEnabledForUser: options.isRopeEnabledForUser,
        discount,
        ropeMaxPrice,
        ropeMaxDistance,
        ropeMinDistance,
    };
};

const calcRopeStatusAndPrice = (
    egg: IGoldenEgg & { currentDistance?: number },
    { ropeMaxPrice, ropeMaxDistance, ropeMinDistance, ownerLastLocation, isRopeEnabledForUser, discount }: RopeOptions,
): RopeStatusAndPrice => {
    if (!isRopeEnabledForUser) {
        return {
            ropeStatus: RopeStatusEnum.NotAvailable,
            ropePrice: 0,
            distance: 0,
        };
    }

    const currentDistance =
        egg?.currentDistance ||
        Math.min(
            ...egg.virtualLocationsMultiPoint?.coordinates.map((coordinates) =>
                geolib.getDistance(
                    {
                        latitude: coordinates[1],
                        longitude: coordinates[0],
                    },
                    {
                        latitude: ownerLastLocation.coordinates[1],
                        longitude: ownerLastLocation.coordinates[0],
                    },
                ),
            ),
        );

    let ropeStatus: RopeStatusEnum = RopeStatusEnum.Available;

    if (currentDistance > ropeMaxDistance) {
        ropeStatus = RopeStatusEnum.ComeCloserToRope;
    }

    if (currentDistance < ropeMinDistance) {
        ropeStatus = RopeStatusEnum.NotAvailable;
    }
    const price =
        (ropeMaxPrice / 1000) *
        ropeMaxDistance *
        Math.pow((currentDistance - ropeMinDistance) / ropeMaxDistance, 0.6) *
        (1 - discount);

    return {
        ropeStatus,
        ropePrice: parseFloat(price.toFixed(4)),
        distance: currentDistance,
    };
};

const getRopePrice = async (eggId: string, addressId: string): Promise<RopeStatusAndPrice> => {
    const isRopeEnabledForUser = await huntService.isRopeEnabledForUser(addressId);

    if (!isRopeEnabledForUser) {
        return DEFAULT_ROPE_STATUS_AND_PRICE;
    }

    const maxEggVisibilityDistance = appConfigService.getOtherEggsMaxVisibleDistance();
    const maxEggsQuantity = appConfigService.getOtherEggsMaxQuantity();

    const eggFilter = {
        validTill: {
            $gt: new Date(),
        },
        opened: false,
    };

    const ownerLastLocation = await userLocationsService.getDuckOwnerLastLocationCached(addressId);

    if (!ownerLastLocation) {
        throw new AuthorizationException('Forbidden', 'User has no saved location');
    }

    const { userEggs, otherPlayerEggs } = await goldenEggsServices.getEggsForUser(addressId, {
        filters: eggFilter,
        maxDistance: maxEggVisibilityDistance,
        limit: maxEggsQuantity,
    });

    const egg = [...userEggs, ...otherPlayerEggs].find((egg) => egg.eggId === eggId);

    if (!egg) {
        return DEFAULT_ROPE_STATUS_AND_PRICE;
    }

    const ropeOptions = await getRopeOptions({
        userAddress: addressId,
        ownerLastLocation,
        isRopeEnabledForUser: true,
    });

    return calcRopeStatusAndPrice(egg, ropeOptions);
};

const ropeService = {
    getRopeOptions,
    calcRopeStatusAndPrice,
    isRopeEnabledForUser,
    getRopePrice,
    increaseRopeSize,
};

export default ropeService;
