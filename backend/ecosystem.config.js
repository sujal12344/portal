module.exports = {
    apps: [
        {
            name: 'BACKEND',
            script: './bundle.js',
            instances: +process.env.BACKEND_INSTANCES || 24,
            autorestart: true,
            exec_mode: 'cluster_mode',
            watch: false,
            env: {
                NODE_ENV: process.env.NODE_ENV || 'production',
                REDIS_URL: process.env.REDIS_URL || 'redis://redis:6379',
                MONGO_URL: process.env.MONGO_URL,
                GAME_MONGO_URL: process.env.GAME_MONGO_URL,
            },
        },
        {
            name: 'GAME_METASERVER', // Not exportsed! Only GAME_PROXY exposed
            script: './gameServer.js',
            autorestart: true,
            watch: false,
            instances: +process.env.GAME_METASERVER_INSTANCES || 10,
            time: true,
            exec_mode: 'cluster',
            env: {
                PORT: 7000,
                GAME_SERVER_INSTANCES: 4,
                IS_META_SERVER: true,
                GAME_SERVER_HOST: process.env.GAME_SERVER_HOSTNAME || 'game-server.wavesducks.com',
                NODE_ENV: process.env.NODE_ENV || 'production',
                REDIS_URL: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
                SELF_HOSTNAME: '127.0.0.1',
                MONGO_URL: process.env.MONGO_URL,
                GAME_MONGO_URL: process.env.GAME_MONGO_URL,
                IS_STAGING: process.env.IS_STAGING || false,
            },
        },
        {
            name: 'GAME_STANDALONE', // Not exportsed! Only GAME_PROXY exposed
            script: './gameServer.js',
            autorestart: true,
            watch: false,
            instances: +process.env.GAME_STANDALONE_INSTANCES || 4,
            time: true,
            exec_mode: 'cluster',
            env: {
                DEBUG: 'colyseus:error,colyseus:errors', //colyseus:matchmaking
                NODE_ENV: process.env.NODE_ENV || 'production',
                REDIS_URL: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
                COLYSEUS_SEAT_RESERVATION_TIME: 30,
                SELF_HOSTNAME: '127.0.0.1',
                MONGO_URL: process.env.MONGO_URL,
                GAME_MONGO_URL: process.env.GAME_MONGO_URL,
                IS_STAGING: process.env.IS_STAGING || false,
            },
        },
        {
            name: 'GAME_WORKER', // Not exportsed! Only GAME_PROXY exposed
            script: './gameWorker.js',
            autorestart: true,
            watch: false,
            instances: 1,
            time: true,
            env: {
                NODE_ENV: process.env.NODE_ENV || 'production',
                REDIS_URL: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
                SELF_HOSTNAME: '127.0.0.1',
                MONGO_URL: process.env.MONGO_URL,
                GAME_MONGO_URL: process.env.GAME_MONGO_URL,
                NODE_URL: process.env.NODE_URL || 'https://cluster.node.turtlenetwork.eu',
                // This seed needs to be filled manually on the server
                GAME_TRANSFER_SEED: process.env.GAME_TRANSFER_SEED,
                SCAN_URL: process.env.SCAN_URL || 'http://51.158.79.187:5001',
                IS_STAGING: process.env.IS_STAGING || false,
            },
        },
    ],
};
