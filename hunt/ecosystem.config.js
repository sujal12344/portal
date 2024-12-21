//eslint-disable-next-line no-undef
module.exports = [
    {
        script: '/app/build/index.js',
        //    instances: +process.env.BACKEND_INSTANCES || 4,
        name: 'duck-hunt',
        env: {
            //eslint-disable-next-line no-undef
            NODE_ENV: process.env.NODE_ENV || 'production',
        },
        output: './logs/out.log',
        error: './logs/error.log',
        log: './logs/combined.log',
    },
    {
        script: '/app/build/worker/index.js',
        name: 'duck-hunt-worker',
        env: {
            //eslint-disable-next-line no-undef
            NODE_ENV: process.env.NODE_ENV || 'production',
        },
        output: './logs/out.log',
        error: './logs/error.log',
        log: './logs/combined.log',
    },
];
