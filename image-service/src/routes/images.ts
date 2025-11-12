import express from 'express';
import type { ParsedQs } from 'qs';

import {
    BULL_COLORS,
    CANINE_COLORS,
    DUCK_COLORS,
    EAGLE_COLORS,
    FELINE_COLORS,
    MUTANT_COLORS,
    possibleGenes,
    TURTLE_COLORS,
} from '$shared/constants';
import { getAddress } from '$shared/domain/constants';
import { Worlds } from '$shared/enums';
import type { CacheApi, DuckConnections } from '$shared/types';
import { limit } from '$shared/utils';

import { getBullColor, onFarmingBulls } from '../domain/bulls';
import { getCanineColor, onFarmingCanines } from '../domain/canines';
import { getDruckParam, getDuckColor, getMantleId, onFarming, onVeggFarming } from '../domain/ducks';
import { getEagleColor, onFarmingEagles } from '../domain/eagles';
import { getFelineColor, onFarmingFelines } from '../domain/felines';
import { getMutantColor, onFarmingMutants } from '../domain/mutants';
import { getTurtleColor, onFarmingTurtles } from '../domain/turtles';
import cacheService from '../services/CacheService';
import wearablesService from '../services/WearablesService';
import * as generator from '../services/imageGenerator';
import { render } from '../utils';
import { parseBoolean, parseString } from '../utils/parsers';

const WORLD = {
    [getAddress('HUNT_DAPP')]: Worlds.Hunt,
    [getAddress('MANTLE_DAPP')]: Worlds.Wars,
    [getAddress('VEGG_FARMING_DAPP')]: Worlds.VeggFarming,
};

const imageRoutes = express.Router();

const generateDucksImage = async (duckName: string, params: ParsedQs): Promise<string> => {
    const grayscale = params.grayscale?.toString().toLowerCase() === 'true';
    const items: DuckConnections = wearablesService.collect(params.items?.toString().split(',') ?? []);
    let perchColor = null;
    const genotype = duckName.split('.')[0].toUpperCase();

    if (genotype.length !== 8) {
        throw new Error('Filename is not 8 genes');
    }

    if (parseBoolean(params.onPerch)) {
        if (params.color && DUCK_COLORS[params.color as string].toUpperCase()) {
            perchColor = (params.color as string).toUpperCase();
        } else {
            throw new Error('Bad color type for perch');
        }
    }

    if (parseBoolean(params.onVPerch)) {
        // TODO: VPerches are ALWAYS pink for now, so we dont have to check if color exists in Duck colors. We just say it is pink
        // example url http://localhost:8010/api/images/DUCK-LLLLLLLL-GG.svg?onVPerch=true
        perchColor = 'P';
    }

    for (let k = 0; k < genotype.length; k++) {
        if (possibleGenes.indexOf(genotype[k]) === -1) {
            throw new Error('Not existing Duck genome');
        }
    }

    let world = Worlds.None;

    if (params.jedi === 'true') {
        world = Worlds.Wars;
    } else if (params.world === 'hunt') {
        world = Worlds.Hunt;
    } else if (params.world === 'vegg') {
        world = Worlds.VeggFarming;
    }

    return generator.generateDuckFromGenotype(genotype, {
        perchColor,
        world,
        druck: params.druck?.toString(),
        items,
        grayscale,
    });
};

const generateTurtleImage = async (turtleName: string, params: ParsedQs): Promise<string> => {
    const grayscale = params.grayscale?.toString().toLowerCase() === 'true';
    const items: DuckConnections = wearablesService.collect(params.items?.toString().split(',') ?? []);

    let beachColor = null;
    const genotype = turtleName.split('.')[0].toUpperCase();

    if (genotype.length !== 8) {
        throw new Error('Filename is not 8 genes');
    }

    if (parseBoolean(params.onPerch)) {
        if (params.color && TURTLE_COLORS[params.color as string].toUpperCase()) {
            beachColor = parseString(params.color);
        } else {
            throw new Error('Bad color type for perch');
        }
    }

    for (let k = 0; k < genotype.length; k++) {
        if (possibleGenes.indexOf(genotype[k]) === -1) {
            throw new Error('Not existing Turtle genome');
        }
    }

    return generator.generateTurtleFromGenotype(genotype, {
        beachColor,
        items,
        grayscale,
    });
};

const generateCaninesImage = async (canineName: string, params: ParsedQs): Promise<string> => {
    const grayscale = params.grayscale?.toString().toLowerCase() === 'true';
    const items: DuckConnections = wearablesService.collect(params.items?.toString().split(',') ?? []);

    let dockingColor = null;
    const genotype = canineName.split('.')[0].toUpperCase();

    if (genotype.length !== 8) {
        throw new Error('Filename is not 8 genes');
    }
    if (parseBoolean(params.onPerch)) {
        if (params.color && CANINE_COLORS[params.color as string].toUpperCase()) {
            dockingColor = parseString(params.color);
        } else {
            throw new Error('Bad color type for perch');
        }
    }

    for (let k = 0; k < genotype.length; k++) {
        if (possibleGenes.indexOf(genotype[k]) === -1) {
            throw new Error('Not existing Canine genome');
        }
    }

    return generator.generateCanineFromGenotype(genotype, {
        dockingColor,
        items,
        grayscale,
    });
};

const generateFelinesImage = async (felineName: string, params: ParsedQs): Promise<string> => {
    const grayscale = params.grayscale?.toString().toLowerCase() === 'true';
    const items: DuckConnections = wearablesService.collect(params.items?.toString().split(',') ?? []);

    let battlegroundColor = null;
    const genotype = felineName.split('.')[0].toUpperCase();

    if (genotype.length !== 8) {
        throw new Error('Filename is not 8 genes');
    }
    if (parseBoolean(params.onPerch)) {
        if (params.color && FELINE_COLORS[params.color as string].toUpperCase()) {
            battlegroundColor = parseString(params.color);
        } else {
            throw new Error('Bad color type for perch');
        }
    }

    for (let k = 0; k < genotype.length; k++) {
        if (possibleGenes.indexOf(genotype[k]) === -1) {
            throw new Error('Not existing Feline genome');
        }
    }

    return generator.generateFelineFromGenotype(genotype, {
        battlegroundColor,
        items,
        grayscale,
    });
};

const generateMutantImage = async (mutantName: string, params: ParsedQs): Promise<string> => {
    const grayscale = params.grayscale?.toString().toLowerCase() === 'true';
    const items: DuckConnections = wearablesService.collect(params.items?.toString().split(',') ?? []);

    let mutariumColor = null;
    const genotype = mutantName.split('.')[0];
    if (parseBoolean(params.onFarming)) {
        if (params.color && MUTANT_COLORS[params.color as string].toUpperCase()) {
            mutariumColor = parseString(params.color);
        } else {
            throw new Error(`Bad color type for Mutariums ${mutariumColor}`);
        }
    }

    for (let k = 0; k < genotype.length; k++) {
        if (possibleGenes.indexOf(genotype[k].toUpperCase()) === -1) {
            throw new Error('Not existing Mutant genome');
        }
    }

    return generator.generateMutantFromGenotype(genotype, {
        mutariumColor,
        items,
        grayscale,
    });
};

const generateEaglesImage = async (eagleName: string, params: ParsedQs): Promise<string> => {
    const grayscale = params.grayscale?.toString().toLowerCase() === 'true';
    const items: DuckConnections = wearablesService.collect(params.items?.toString().split(',') ?? []);

    let garageColor = null;
    const genotype = eagleName.split('.')[0].toUpperCase();

    if (genotype.length !== 8) {
        throw new Error('Filename is not 8 genes');
    }
    if (parseBoolean(params.onPerch)) {
        if (params.color && EAGLE_COLORS[params.color as string].toUpperCase()) {
            garageColor = parseString(params.color);
        } else {
            throw new Error('Bad color type for perch');
        }
    }

    for (let k = 0; k < genotype.length; k++) {
        if (possibleGenes.indexOf(genotype[k]) === -1) {
            throw new Error('Not existing Eagle genome');
        }
    }

    return generator.generateEagleFromGenotype(genotype, {
        garageColor,
        items,
        grayscale,
    });
};

const generateBullsImage = async (bullName: string, params: ParsedQs): Promise<string> => {
    const grayscale = params.grayscale?.toString().toLowerCase() === 'true';
    const items: DuckConnections = wearablesService.collect(params.items?.toString().split(',') ?? []);

    let ranchColor = null;
    const genotype = bullName.split('.')[0].toUpperCase();

    if (genotype.length !== 8) {
        throw new Error('Filename is not 8 genes');
    }

    if (parseBoolean(params.onPerch)) {
        if (params.color && BULL_COLORS[params.color as string].toUpperCase()) {
            ranchColor = parseString(params.color);
        } else {
            throw new Error('Bad color type for ranch');
        }
    }

    for (let k = 0; k < genotype.length; k++) {
        if (possibleGenes.indexOf(genotype[k]) === -1) {
            throw new Error('Not existing Bull genome');
        }
    }

    return generator.generateBullFromGenotype(genotype, {
        ranchColor,
        items,
        grayscale,
    });
};

const isMutarium = (name: string): boolean => name.startsWith('ART-MUTARIUM');

const getWorld = async (locks: CacheApi.Lock[]): Promise<Worlds> => {
    const lock = locks.find(({ dApp }) => dApp in WORLD);
    return WORLD[lock?.dApp] ?? Worlds.None;
};

const getSvg = async (name: string, queryParams: ParsedQs): Promise<string> => {
    if (name === 'DUCK-MANTLE-0' || name === 'ACCESS-RACE' || name === 'ACCESS-HUNT' || name.startsWith('ART')) {
        return generator.generateItem(name);
    }
    if (name.startsWith('TRTL')) {
        const [, genotype] = name.split('-');

        return generateTurtleImage(genotype, queryParams);
    }
    if (name.startsWith('DUCK')) {
        const [, genotype] = name.split('-');
        return generateDucksImage(genotype, queryParams);
    }
    if (name.startsWith('MTNT')) {
        const [, genotype] = name.split('-');
        return generateMutantImage(genotype, queryParams);
    }
    if (name.startsWith('BABY')) {
        return generator.generateDuckling(name, {
            stage: parseInt(queryParams.stage?.toString() ?? '1', 10),
        });
    }
    if (name.startsWith('CANI')) {
        const [, genotype] = name.split('-');
        return generateCaninesImage(genotype, queryParams);
    }
    if (name.startsWith('FELI')) {
        const [, genotype] = name.split('-');
        return generateFelinesImage(genotype, queryParams);
    }
    if (name.startsWith('EAGL')) {
        const [, genotype] = name.split('-');
        return generateEaglesImage(genotype, queryParams);
    }
    if (name.startsWith('BULL')) {
        const [, genotype] = name.split('-');
        return generateBullsImage(genotype, queryParams);
    }

    throw new Error('Not supported NFT type');
};

const buildDuckItems = (connections) => {
    return connections.reduce((res, { item, type }) => {
        res[type] = item.name;
        return res;
    }, {});
};

const determinePerchColor = (animal) => {
    const isVeggFarming = onVeggFarming(animal) ? 'P' : null;
    return onFarming(animal) ? getDuckColor(animal) : isVeggFarming;
};

imageRoutes.get('/ducks/:assetId.:type', async (req: express.Request, res: express.Response) => {
    const { assetId, type } = req.params;
    const encodedData = req.query.data as string;

    try {
        let duck;
        if (encodedData) {
            const decodedData = JSON.parse(decodeURIComponent(Buffer.from(encodedData, 'base64').toString('utf-8')));
            duck = { ...decodedData, exists: true };
        } else {
            duck = await cacheService.fetchDuck(assetId);
            if (!duck) throw new Error('Duck not found.');
        }

        const { name: duckName, connections: duckConnections, locks: duckLocks, exists } = duck;

        const grayscale = exists === false || req.query.filter === 'grayscale';

        const genotype = duckName.split('-')[1];

        const items = buildDuckItems(duckConnections);

        const perchColor = determinePerchColor(duck);

        const druck = getDruckParam(assetId);
        let world = await getWorld(duckLocks);

        if (world === Worlds.VeggFarming) {
            const mantleIdFromQuery = req.query.mantleId?.toString();
            const mantleIdFromDuck = (duck as any).mantleId || (duck as any).artefacts?.mantle?.id; // Cache Fallback
            const mantleId = mantleIdFromQuery || mantleIdFromDuck || (await getMantleId(assetId, mantleIdFromQuery));

            if (!mantleId) {
                world = Worlds.None;
            }
        }

        const svgBody = generator.generateDuckFromGenotype(genotype, {
            perchColor,
            world,
            druck,
            items,
            grayscale,
        });
        await render(svgBody, type, res);
    } catch (e) {
        res.status(404).send(e.message);
        return;
    }
});

imageRoutes.get('/turtles/:assetId.:type', async (req: express.Request, res: express.Response) => {
    const { assetId, type } = req.params;
    const encodedData = req.query.data as string;

    try {
        let turtle;

        if (encodedData) {
            const decodedData = JSON.parse(decodeURIComponent(Buffer.from(encodedData, 'base64').toString('utf-8')));
            turtle = { ...decodedData, exists: true };
        } else {
            turtle = await cacheService.fetchTurtle(assetId);
            if (!turtle) throw new Error('Turtle not found.');
        }

        const { name: turtleName, connections: turtleConnections, exists } = turtle;
        const grayscale = exists === false || req.query.filter === 'grayscale';
        const genotype = turtleName.split('-')[1];
        const items = turtleConnections.reduce((res, { item, type }) => ({ ...res, [type]: item.name }), {});
        const beachColor = onFarmingTurtles(turtle) ? getTurtleColor(turtle) : null;

        const svgBody = generator.generateTurtleFromGenotype(genotype, {
            beachColor,
            items,
            grayscale,
        });

        await render(svgBody, type, res);
    } catch (e) {
        res.status(404).send(e.message);
        return;
    }
});

imageRoutes.get('/mutants/:assetId.:type', async (req: express.Request, res: express.Response) => {
    const { assetId, type } = req.params;
    const encodedData = req.query.data as string;

    try {
        let mutant;
        if (encodedData) {
            const decodedData = JSON.parse(decodeURIComponent(Buffer.from(encodedData, 'base64').toString('utf-8')));
            mutant = { ...decodedData, exists: true };
        } else {
            mutant = await cacheService.fetchMutant(assetId);
            if (!mutant) throw new Error('Mutant not found.');
        }

        const { name: mutantName, connections: mutantConnections } = mutant;
        const genotype = mutantName.split('-')[1];
        const items = mutantConnections.reduce((res, { item, type }) => ({ ...res, [type]: item.name }), {});
        const mutariumColor = onFarmingMutants(mutant) ? getMutantColor(mutant) : null;

        const svgBody = generator.generateMutantFromGenotype(genotype, {
            mutariumColor,
            items,
            grayscale: false,
        });

        await render(svgBody, type, res);
    } catch (e) {
        res.status(404).send(e.message);
        return;
    }
});

imageRoutes.get('/felines/:assetId.:type', async (req: express.Request, res: express.Response) => {
    const { assetId, type } = req.params;
    const encodedData = req.query.data as string;

    try {
        let felines;

        if (encodedData) {
            const decodedData = JSON.parse(decodeURIComponent(Buffer.from(encodedData, 'base64').toString('utf-8')));
            felines = { ...decodedData, exists: true };
        } else {
            felines = await cacheService.fetchFelines(assetId);
            if (!felines) throw new Error('Felines not found.');
        }

        const { name: felineName, connections: felineConnections, exists } = felines;
        const grayscale = exists === false || req.query.filter === 'grayscale';
        const genotype = felineName.split('-')[1];
        const items = felineConnections.reduce((res, { item, type }) => ({ ...res, [type]: item.name }), {});
        const battlegroundColor = onFarmingFelines(felines) && getFelineColor(felines);

        const svgBody = generator.generateFelineFromGenotype(genotype, {
            battlegroundColor,
            items,
            grayscale,
        });

        await render(svgBody, type, res);
    } catch (e) {
        res.status(404).send(e.message);
        return;
    }
});

imageRoutes.get('/canines/:assetId.:type', async (req: express.Request, res: express.Response) => {
    const { assetId, type } = req.params;
    const encodedData = req.query.data as string;

    try {
        let canines;

        if (encodedData) {
            const decodedData = JSON.parse(decodeURIComponent(Buffer.from(encodedData, 'base64').toString('utf-8')));
            canines = { ...decodedData, exists: true };
        } else {
            canines = await cacheService.fetchCanines(assetId);
            if (!canines) throw new Error('Canines not found.');
        }

        const { name: canineName, connections: canineConnections, exists } = canines;
        const grayscale = exists === false || req.query.filter === 'grayscale';
        const genotype = canineName.split('-')[1];
        const items = canineConnections.reduce((res, { item, type }) => ({ ...res, [type]: item.name }), {});
        const dockingColor = onFarmingCanines(canines) && getCanineColor(canines);

        const svgBody = generator.generateCanineFromGenotype(genotype, {
            dockingColor,
            items,
            grayscale,
        });

        await render(svgBody, type, res);
    } catch (e) {
        res.status(404).send(e.message);
        return;
    }
});

imageRoutes.get('/eagles/:assetId.:type', async (req: express.Request, res: express.Response) => {
    const { assetId, type } = req.params;
    const encodedData = req.query.data as string;

    try {
        let eagles;

        if (encodedData) {
            const decodedData = JSON.parse(decodeURIComponent(Buffer.from(encodedData, 'base64').toString('utf-8')));
            eagles = { ...decodedData, exists: true };
        } else {
            eagles = await cacheService.fetchEagle(assetId);
            if (!eagles) throw new Error('Eagles not found.');
        }

        const { name: eagleName, connections: eagleConnections, exists } = eagles;
        const grayscale = exists === false || req.query.filter === 'grayscale';
        const genotype = eagleName.split('-')[1];
        const items = eagleConnections.reduce(
            (res: DuckConnections, { item, type }) => ({ ...res, [type]: item.name }),
            {},
        );
        const garageColor = onFarmingEagles(eagles) && getEagleColor(eagles);

        const svgBody = generator.generateEagleFromGenotype(genotype, {
            garageColor,
            items,
            grayscale,
        });

        await render(svgBody, type, res);
    } catch (e) {
        res.status(404).send(e.message);
        return;
    }
});

imageRoutes.get('/bulls/:assetId.:type', async (req: express.Request, res: express.Response) => {
    const { assetId, type } = req.params;
    const encodedData = req.query.data as string;

    try {
        let bulls;

        if (encodedData) {
            const decodedData = JSON.parse(decodeURIComponent(Buffer.from(encodedData, 'base64').toString('utf-8')));
            bulls = { ...decodedData, exists: true };
        } else {
            bulls = await cacheService.fetchBull(assetId);
            if (!bulls) throw new Error('Bulls not found.');
        }

        const { name: bullName, connections: bullConnections, exists } = bulls;
        const grayscale = exists === false || req.query.filter === 'grayscale';
        const genotype = bullName.split('-')[1];
        const items = bullConnections.reduce(
            (res: DuckConnections, { item, type }) => ({ ...res, [type]: item.name }),
            {},
        );
        const ranchColor = onFarmingBulls(bulls) && getBullColor(bulls);

        const svgBody = generator.generateBullFromGenotype(genotype, {
            ranchColor,
            items,
            grayscale,
        });

        await render(svgBody, type, res);
    } catch (e) {
        res.status(404).send(e.message);
        return;
    }
});

imageRoutes.get('/ducklings/:assetId.:type', async (req: express.Request, res: express.Response) => {
    const { assetId, type } = req.params;
    const { name, growth, feedNeeded } = req.query;

    try {
        let duckling;

        if (name && growth && feedNeeded) {
            duckling = {
                name,
                growth: growth,
                feedNeeded: feedNeeded,
            };
        } else {
            duckling = await cacheService.fetchDuckling(assetId);
            if (!duckling) throw new Error('Duckling not found.');
        }

        const growPercentage = duckling.growth / duckling.feedNeeded;
        const stage = Math.trunc(growPercentage / 0.25) + 1;

        const svgBody = generator.generateDuckling(duckling.name, { stage: limit(1, 4, stage) });

        await render(svgBody, type, res);
    } catch (e) {
        res.status(404).send(e.message);
        return;
    }
});

imageRoutes.get('/items/:assetId.:type', async (req: express.Request, res: express.Response) => {
    const { assetId, type } = req.params;
    const { name } = req.query;
    let item;
    try {
        if (name) {
            item = { name };
        } else {
            item = await cacheService.fetchItem(assetId);
        }
        const svgBody = generator.generateItem(item.name);

        await render(svgBody, type, res);
    } catch (e) {
        res.status(404).send(e.message);
        return;
    }
});

imageRoutes.get('/perches/:color.:type', async (req, res) => {
    const { color, type } = req.params;

    const svgBody = generator.getPerch(color);
    await render(svgBody, type, res);
});

imageRoutes.get('/legacy-perches/:color.:type', async (req, res) => {
    const { color, type } = req.params;

    const svgBody = generator.getPerch(color);
    await render(svgBody, type, res);
});

imageRoutes.get('/vperches/:color.:type', async (req, res) => {
    const { type } = req.params;

    const svgBody = generator.getVPerch();
    await render(svgBody, type, res);
});

imageRoutes.get('/beaches/:color.:type', async (req, res) => {
    const { color, type } = req.params;

    const svgBody = generator.getBeach(color);
    await render(svgBody, type, res);
});

imageRoutes.get('/mutariums/:color.:type', async (req, res) => {
    const { color, type } = req.params;

    const svgBody = generator.getMutarium(color);
    await render(svgBody, type, res);
});

imageRoutes.get('/dockings/:color.:type', async (req, res) => {
    const { color, type } = req.params;

    const svgBody = generator.getDocking(color);
    await render(svgBody, type, res);
});

imageRoutes.get('/battlegrounds/:color.:type', async (req, res) => {
    const { color, type } = req.params;

    const svgBody = generator.getBattleground(color);
    await render(svgBody, type, res);
});

imageRoutes.get('/garages/:color.:type', async (req, res) => {
    const { color, type } = req.params;

    const svgBody = generator.getGarage(color);
    await render(svgBody, type, res);
});

imageRoutes.get('/ranches/:color.:type', async (req, res) => {
    const { color, type } = req.params;

    const svgBody = generator.getRanch(color);
    await render(svgBody, type, res);
});

imageRoutes.get('/images/:name.:type', async (req: express.Request, res: express.Response) => {
    const { name, type } = req.params;
    let svgBody = '';

    try {
        if (isMutarium(name)) {
            svgBody = generator.getMutarium(name.split('-').at(-1));
        } else {
            svgBody = await getSvg(name, req.query);
        }

        await render(svgBody, type, res);
        return;
    } catch (e) {
        res.status(404).send(e.message);
        return;
    }
});

export default imageRoutes;
