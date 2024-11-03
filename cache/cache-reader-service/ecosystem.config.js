module.exports = [
    {
        script: '/app/build/cache-reader-service/src/cache-reader.js',
        name: 'app',
        exec_mode: 'cluster',
        instances: +process.env.CACHE_READER_INSTANCES || 12,
        env: {
            NODE_ENV: process.env.NODE_ENV || 'production',
        },
        output: './logs/out.log',
        error: './logs/error.log',
        log: './logs/combined.log',
    },
];
