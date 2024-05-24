module.exports = [
    {
        script: '/app/build/cache-writer-service/src/cache-writer.js',
        name: 'app',
        env: {
            NODE_ENV: process.env.NODE_ENV || 'production',
        },
        output: './logs/out.log',
        error: './logs/error.log',
        log: './logs/combined.log',
    },
    {
        script: '/app/build/cache-writer-service/src/cache-writer-http-server.js',
        name: 'server',
        env: {
            NODE_ENV: process.env.NODE_ENV || 'production',
        },
        output: './logs/server-out.log',
        error: './logs/server-error.log',
        log: './logs/server-combined.log',
    },
    {
        script: '/app/build/cache-writer-service/src/cache-write-continuous-processes.js',
        name: 'continuous-processes',
        env: {
            NODE_ENV: process.env.NODE_ENV || 'production',
        },
        output: './logs/continuous-processes-out.log',
        error: './logs/continuous-processes-error.log',
        log: './logs/continuous-processes-combined.log',
    },
];
