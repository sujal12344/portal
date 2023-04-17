import express from 'express';
import { Schema } from 'mongoose';
import bodyParser from 'body-parser';
import cors from 'cors';
import axios from 'axios';

import { getAssetID } from '$shared/domain/constants';

import { cacheMongoose } from '../../models/mongo';
import { NODE_URL } from '../../constants';
import { IMinecraftAvailableDucks } from './interface';

interface IDuckResultForRound {
    address: string;
    points: number;
    paidOut: boolean;
}

interface IUserResultForRound {
    address: string;
    points: number;
    paidOut: boolean;
}

interface IResultForRound {
    timestamp: number;
    duck: IDuckResultForRound[];
    user: IUserResultForRound[];
    totalDuckPoints: number;
    userDuckPoints: number;
}

interface IPaidOut {
    timestamp: number;
    type: 'duck' | 'user';
    address: string;
}

const EGG_ASSET_ID = getAssetID('EGG');

const MinecraftRouter = express.Router();
const collection = process.env.MINECRAFT_RESULT || 'minecraft';
const AVAILABLE_DUCKS_URL =
    process.env.AVAILABLE_DUCKS_URL || 'http://localhost:8000/api/v1/mock/minecraft/available-ducks';

MinecraftRouter.use(bodyParser.json());

const MinecraftSchema = new Schema<IResultForRound>(
    {
        timestamp: { type: Number },
        duck: [
            {
                address: { type: String },
                points: { type: Number },
                paidOut: { type: Boolean },
            },
        ],
        user: [
            {
                address: { type: String },
                points: { type: Number },
                paidOut: { type: Boolean },
            },
        ],
        totalDuckPoints: { type: Number },
        userDuckPoints: { type: Number },
    },
    { strict: false },
);
const Minecraft = cacheMongoose.model<IResultForRound>(collection, MinecraftSchema);
const corsOption = {
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
    exposedHeaders: ['x-auth-token'],
};

MinecraftRouter.use(cors(corsOption));

const payOut = (_type: 'duck' | 'user', _userOrDuck: IDuckResultForRound | IUserResultForRound) => {
    // TODO: ????
};

MinecraftRouter.get('/minecraft/available-ducks', async (req, res) => {
    const result: IMinecraftAvailableDucks[] = (await axios.get(AVAILABLE_DUCKS_URL)).data.data;
    res.status(200).json({ status: 1, data: { result } });
});

MinecraftRouter.post('/minecraft', (req: { body: IResultForRound }, res) => {
    const MinecraftModel = new Minecraft(req.body);
    MinecraftModel.save();
    res.status(200).json({ status: 1 });
});

MinecraftRouter.get('/minecraft', async (req, res) => {
    const data: IResultForRound[] = await Minecraft.find();
    res.status(200).json({ status: 1, data });
});

MinecraftRouter.get('/minecraft/egg-balance', async (req: { query: { address: string } }, res) => {
    const address = req.query.address;
    axios
        .get(`${NODE_URL}/assets/balance/${address}/${EGG_ASSET_ID}`)
        .then((e) => {
            if (!e || !e.data) {
                return res.json({
                    status: 0,
                    error: 'No address or address is incorrect!',
                });
            }
            res.json({
                status: 1,
                data: {
                    balance: e.data.balance / 1e8,
                },
            });
        })
        .catch(() => {
            res.json({
                status: 0,
                error: 'No address or address is incorrect!',
            });
        });
});

MinecraftRouter.post('/minecraft/pay-out', async (req: { body: IPaidOut }, res) => {
    const data: IResultForRound = await Minecraft.findOne({ timestemp: req.body.timestamp });
    if (req.body.type === 'user') {
        data.user.forEach((u) => {
            if (u.address === req.body.address && !u.paidOut) {
                payOut('user', {
                    ...u,
                    paidOut: true,
                });
            }
        });
    } else if (req.body.type === 'duck') {
        data.duck.forEach((d) => {
            if (d.address === req.body.address && !d.paidOut) {
                payOut('duck', {
                    ...d,
                    paidOut: true,
                });
            }
        });
    }
    await Minecraft.updateOne({ timestemp: req.body.timestamp }, data);
    res.status(200).json({ status: 1 });
});

export default MinecraftRouter;
