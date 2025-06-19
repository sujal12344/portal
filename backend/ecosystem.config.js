module.exports = {
    apps: [
        {
            name: 'BACKEND',
            script: './bundle.js',
            instances: +process.env.BACKEND_INSTANCES || 12,
            autorestart: true,
            exec_mode: 'cluster_mode',
            watch: false,
            env: {
                NODE_ENV: process.env.NODE_ENV || 'production',
                REDIS_URL: process.env.REDIS_URL || 'redis://redis:6379',
                MONGO_URL: process.env.MONGO_URL,
            },
        },
    ],
};
