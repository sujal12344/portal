import express from 'express';

import { apiEntityResolver, apiListResolver, isSort } from '../domain/api';
import { getUsersBulls } from '../services/bulls-services';
import { getUsersCanines } from '../services/canines-services';
import { getUsersDucklings } from '../services/ducklings-services';
import { getUsersDucks } from '../services/ducks-services';
import { getUsersFelines } from '../services/felines-services';
import { getEmptyPerches, getUserArGlasses, getUserItems, getUserMantles } from '../services/items-services';
import keysService from '../services/keys-service';
import { getUsersMutants } from '../services/mutants-service';
import { getUsersTurtles } from '../services/turtles-services';
import getQueryParams from '../utils/getQueryParams';
import { getUsersEagles } from '../services/eagles-services';
import { getUsersHasAnimalType } from '../services/nfts-services';
import { getUserOpenBids } from '../services/auctions-services';
import itemsRepository from '../repository/items-repository';

const addressesRouter = express.Router();

addressesRouter.get('/addresses/:address/ducks', (req, res) => {
    const { address } = req.params;

    return apiListResolver(() => {
        const { on, unlocked, rentedByMe, sort, size, page, canBreed, generation } = getQueryParams(req.query, {
            on: { type: 'string[]' },
            unlocked: { type: 'boolean' },
            rentedByMe: { type: 'boolean' },
            includeExtinct: { type: 'boolean' },
            canBreed: { type: 'boolean' },
            generation: { type: 'string' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });

        return getUsersDucks(address, { on, unlocked, rentedByMe, canBreed, generation }, sort, { page, size });
    }, res);
});

addressesRouter.get('/addresses/:address/ducklings', (req, res) => {
    const { address } = req.params;

    return apiListResolver(() => {
        const { sort, page, size } = getQueryParams(req.query, {
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });

        return getUsersDucklings(address, sort, { page, size });
    }, res);
});

addressesRouter.get('/addresses/:address/turtles', (req, res) => {
    const { address } = req.params;

    return apiListResolver(() => {
        const { on, unlocked, sort, size, page, canBreed, generation } = getQueryParams(req.query, {
            on: { type: 'string[]' },
            unlocked: { type: 'boolean' },
            includeExtinct: { type: 'boolean' },
            canBreed: { type: 'boolean' },
            generation: { type: 'string' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });

        return getUsersTurtles(address, { on, unlocked, canBreed, generation }, sort, { page, size });
    }, res);
});

addressesRouter.get('/addresses/:address/ar-glasses', (req, res) => {
    const { address } = req.params;

    return apiListResolver(() => {
        const { onlyAvailable, sort, page, size } = getQueryParams(req.query, {
            onlyAvailable: { type: 'boolean' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });

        return getUserArGlasses(address, { onlyAvailable }, sort, { page, size });
    }, res);
});

addressesRouter.get('/addresses/:address/mantles', (req, res) => {
    const { address } = req.params;

    return apiListResolver(() => {
        const { onlyAvailable, sort, page, size } = getQueryParams(req.query, {
            onlyAvailable: { type: 'boolean' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });

        return getUserMantles(address, { onlyAvailable }, sort, { page, size });
    }, res);
});
addressesRouter.get('/addresses/:address/mantles/free', (req, res) => {
    const { address } = req.params;

    return apiEntityResolver(async () => {
        const data = await itemsRepository.getUserFreeMantles(address);

        return { entity: data };
    }, res);
});

addressesRouter.get('/addresses/:address/items', async (req, res) => {
    const { address } = req.params;

    return apiListResolver(async () => {
        const { onlyAvailable, sort, page, size } = getQueryParams(req.query, {
            onlyAvailable: { type: 'boolean' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });

        const items = await getUserItems(address, { onlyAvailable }, sort, { page, size });

        return items;
    }, res);
});

addressesRouter.get('/addresses/:address/bids', async (req, res) => {
    const { address } = req.params;

    return apiEntityResolver(async () => {
        const userBids = await getUserOpenBids(address);

        return { entity: userBids };
    }, res);
});

addressesRouter.get('/addresses/:address/empty-perches', async (req, res) => {
    const { address } = req.params;

    return apiEntityResolver(async () => {
        const emptyPerches = await getEmptyPerches(address);

        return { entity: emptyPerches };
    }, res);
});

addressesRouter.get('/addresses/data/:address', async (req, res) => {
    const { address } = req.params;
    let response;
    if (req.query.matches) {
        response = await keysService.getMatches(address, req.query.matches.toString());
    } else if (req.query.key) {
        response = await keysService.getByKeys(address, req.query.key as string | string[]);
        if (!response) {
            response = [];
        }
    } else {
        response = await keysService.getFullState(address);
    }
    res.json(response);
});

addressesRouter.get('/addresses/data/:address/:key', async (req, res) => {
    const { address, key } = req.params;
    const valueByKey = await keysService.getByKey(address, key);
    if (valueByKey) {
        res.json(valueByKey);
    } else {
        res.status(404).json({});
    }
});

addressesRouter.get('/addresses/:address/mutants', (req, res) => {
    const { address } = req.params;

    return apiListResolver(() => {
        const { on, unlocked, sort, size, page } = getQueryParams(req.query, {
            on: { type: 'string[]' },
            unlocked: { type: 'boolean' },
            includeExtinct: { type: 'boolean' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });

        return getUsersMutants(address, { on, unlocked }, sort, { page, size });
    }, res);
});
addressesRouter.get('/addresses/:address/canines', (req, res) => {
    const { address } = req.params;

    return apiListResolver(() => {
        const { on, unlocked, sort, size, page, canBreed, generation } = getQueryParams(req.query, {
            on: { type: 'string[]' },
            unlocked: { type: 'boolean' },
            includeExtinct: { type: 'boolean' },
            canBreed: { type: 'boolean' },
            generation: { type: 'string' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });

        return getUsersCanines(address, { on, unlocked, canBreed, generation }, sort, { page, size });
    }, res);
});

addressesRouter.get('/addresses/:address/felines', (req, res) => {
    const { address } = req.params;

    return apiListResolver(() => {
        const { on, unlocked, sort, size, page, canBreed, generation } = getQueryParams(req.query, {
            on: { type: 'string[]' },
            unlocked: { type: 'boolean' },
            rentedByMe: { type: 'boolean' },
            includeExtinct: { type: 'boolean' },
            canBreed: { type: 'boolean' },
            generation: { type: 'string' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });

        return getUsersFelines(address, { on, unlocked, canBreed, generation }, sort, { page, size });
    }, res);
});

addressesRouter.get('/addresses/:address/eagles', (req, res) => {
    const { address } = req.params;

    return apiListResolver(() => {
        const { on, unlocked, sort, size, page, canBreed, generation } = getQueryParams(req.query, {
            on: { type: 'string[]' },
            unlocked: { type: 'boolean' },
            rentedByMe: { type: 'boolean' },
            includeExtinct: { type: 'boolean' },
            canBreed: { type: 'boolean' },
            generation: { type: 'string' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });

        return getUsersEagles(address, { on, unlocked, canBreed, generation }, sort, { page, size });
    }, res);
});

addressesRouter.get('/addresses/:address/bulls', (req, res) => {
    const { address } = req.params;
    return apiListResolver(() => {
        const { on, unlocked, sort, size, page, canBreed, generation } = getQueryParams(req.query, {
            on: { type: 'string[]' },
            unlocked: { type: 'boolean' },
            rentedByMe: { type: 'boolean' },
            includeExtinct: { type: 'boolean' },
            canBreed: { type: 'boolean' },
            generation: { type: 'string' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });

        return getUsersBulls(address, { on, unlocked, canBreed, generation }, sort, { page, size });
    }, res);
});

addressesRouter.get('/addresses/:address/has-animals', async (req, res) => {
    const { address } = req.params;

    return apiEntityResolver(async () => {
        const data = await getUsersHasAnimalType(address);

        return { entity: data };
    }, res);
});

export default addressesRouter;
