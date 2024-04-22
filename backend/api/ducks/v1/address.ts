import express from 'express';

import type { IDuckDetails } from '$shared/types';
import { logError } from '$shared/services/log';
import { getAddress } from '$shared/domain/constants';

import { Metarace, MetaraceNFTTypesEnum } from '../../../metarace/Metarace';
import ducksService from '../../../services/DucksService';
import cacheService from '../../../services/CacheService';
import duckHuntService from '../../../services/DuckHuntService';
import { parseStringArray } from '../../../utils';

const HUNT_DAPP_ADDRESS = getAddress('NEW_HUNT_DAPP');

const ducksOnAddressRoutes = express.Router();

ducksOnAddressRoutes.get('/address/:address', async (req, res) => {
    const { address } = req.params;
    const includeMetaraceParams =
        req.query.metaraceParams &&
        typeof req.query.metaraceParams === 'string' &&
        (req.query.metaraceParams.toLowerCase() === 'true' || req.query.metaraceParams === '1');
    const withParam = parseStringArray(req.query.with);
    const withAllRentedDucks = withParam.includes('rentedDuck');
    const withVeggFarming = withParam.includes('veggFarming');
    const withFarming = withParam.includes('farming');
    const withLegacyFarming = withParam.includes('legacyFarming');
    const ducks = await ducksService
        .getReadyDucks(address, {
            getOnSale: !includeMetaraceParams,
            getCanBreedStatus: !includeMetaraceParams,
            getFarmingRewards: !includeMetaraceParams,
            getAchievements: address !== HUNT_DAPP_ADDRESS,
            getInWarsDucks: !includeMetaraceParams,
            getOnMetarace: true,
            getOnFarming: withFarming,
            getOnLegacyFarming: withLegacyFarming,
            getOnVeggFarming: withVeggFarming,
            getAllRentedDucks: withAllRentedDucks,
            getRented: withAllRentedDucks,
        })
        .catch((e): IDuckDetails[] => {
            logError(e, '[ERROR][DUCKS ON ADDRESS]', address);
            return [];
        });

    if (ducks.length === 0) {
        return res.json([]);
    }

    if (includeMetaraceParams) {
        const ducksInGame = ducks.filter((duck) => duck.lockedInGame);
        const connections = await cacheService
            .fetchDucksConnections({
                assetId: ducksInGame.map(({ assetId }) => assetId),
            })
            .catch((e) => {
                logError(e, '[ERROR][DUCKS ON ADDRESS][DUCKS CONNECTIONS]', address);
                return {};
            });

        return res.json(
            ducksInGame.map((duck) => ({
                ...duck,
                metaraceParams: Metarace.getNFTParameters(MetaraceNFTTypesEnum.Duck, {
                    rarity: duck.rarity,
                    name: duck.name,
                    achievements: duck.achievements.a,
                    number: duck.achievements.n,
                    connections: connections[duck.assetId],
                }),
            })),
        );
    }
    console.log('BACKEND DUCKS', ducks.length, ducks, HUNT_DAPP_ADDRESS, req.params.address);
    if (HUNT_DAPP_ADDRESS === req.params.address) {
        const ducksIds = ducks.map((duck) => duck.assetId);
        const ducksProps = await cacheService
            .fetchDucksProps({ lockedOn: HUNT_DAPP_ADDRESS, assetId: ducksIds })
            .catch((e) => {
                logError(e, '[ERROR][DUCKS ON ADDRESS][GET DUCK PROPS]', address);
                return {};
            });
        const owners = await duckHuntService.fetchLockedDucksOwners();

        return res.json(
            ducks.map((duck) => ({
                ...duck,
                huntPower: duck.huntPower || ducksProps[duck.assetId]?.rarity || duck.rarity,
                owner: owners[duck.assetId],
            })),
        );
    }

    res.json(ducks);
});

export default ducksOnAddressRoutes;
