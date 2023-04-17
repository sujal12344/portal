module.exports = [
    {
        name: 'IMAGE_SERVICE',
        script: './bundle.js',
        instances: +process.env.INSTANCES || 4,
        autorestart: true,
        exec_mode: 'cluster',
        watch: false,
        env: {
            NODE_ENV: process.env.NODE_ENV || 'production',
        },
    },
];
