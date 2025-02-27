import { Server } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import * as Sentry from '@sentry/node';
import axios from 'axios';
import cors from 'cors';
import express from 'express';
import expressBasicAuth from 'express-basic-auth';
import { createServer } from 'http';
import FightRoom from './game/FightRoom';
import MatchmakingRoom from './game/MatchmakingRoom';
import ApiRouter from './game/api';
import BullQueues from './game/bullmq/BullQueues';
import BullBoard from './game/bullmq/monitor/BullBoard';
import MetaServerService, { AVAILABLE_HOSTS } from './game/meta/MetaServerService';
import PlayersOnline from './game/meta/PlayersOnline';
import DuckModel from './game/models/duck';
import connectGameMongoose from './models/game-mongo';
import './sentry';

const PORT = MetaServerService.isMetaServer
    ? Number(process.env.PORT)
    : AVAILABLE_HOSTS[process.env.NODE_APP_INSTANCE].port;

if (!PORT) throw new Error(`NO MORE AVAILABLE HOST FOR INSTANCE ${process.env.NODE_APP_INSTANCE}`);

const app = express();

app.use(cors({ allowedHeaders: '*', methods: '*' }));

if (MetaServerService.isMetaServer) {
    PlayersOnline.reset().then();
    app.use('/api', ApiRouter);
}

const gameServer = new Server({
    transport: new WebSocketTransport({
        server: createServer(app),
    }),
});

process.on('uncaughtException', (e) => {
    axios
        .get(
            `https://api.telegram.org/bot395566512:AAHoa3IsH_U1QpnFP5LO-spcB70tcWGxi1g/sendMessage?chat_id=-1001518474067&text=${JSON.stringify(
                e,
            )}`,
        )
        .then(() => {
            process.exit(228);
        });
});
process.on('unhandledRejection', (e) => {
    axios
        .get(
            `https://api.telegram.org/bot395566512:AAHoa3IsH_U1QpnFP5LO-spcB70tcWGxi1g/sendMessage?chat_id=-1001518474067&text=${JSON.stringify(
                e,
            )}`,
        )
        .then(() => {});
});

gameServer.define('FightRoom', FightRoom);
gameServer.define('MatchmakingRoom', MatchmakingRoom);

connectGameMongoose().then(
    () => {
        console.log(`mongodb: connected ${process.env.GAME_MONGO_URL}`);
        if (MetaServerService.isMetaServer) {
            DuckModel.UnlockAll().then();
            // const { monitor } = require('@colyseus/monitor');
            const queues = [BullQueues.lapQueue, BullQueues.duckQueue];
            const bullBoard = BullBoard.getInstance(queues);

            // Disabled due to not working as expected, will leave this for future reference
            // app.use(
            //     '/colyseus/monitor',
            //     expressBasicAuth({ users: { monitor: '7Ld64Dyr9pd6kIZq' }, challenge: true }),
            //     monitor(),
            // );
            // console.log(`Colyseus monitor dashboard available at http://localhost:${PORT}/colyseus/monitor`);

            app.use(
                bullBoard.PATH,
                expressBasicAuth({ users: { monitor: 'MjCh3cc4raokNYmO' }, challenge: true }),
                bullBoard.serverAdapter.getRouter(),
            );
            console.info(`Bull dashboard available at http://localhost:${PORT}${bullBoard.PATH}`);
            Sentry.setupExpressErrorHandler(app);
            app.listen(PORT, () => {
                console.info(`Ducks game server is listening on http://localhost:${PORT}`);
            });
        } else {
            gameServer.onShutdown(() => console.info('server is down'));
            Sentry.setupExpressErrorHandler(app);
            gameServer.listen(PORT).then(() => {
                console.info(`redis: connected ${process.env.REDIS_URL}`);
                console.info(`Ducks game server is listening on http://localhost:${PORT}`);
            });
        }
    },
    (e) => {
        console.error(e);
    },
);
