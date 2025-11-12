import mongoose from 'mongoose';
import { log } from '$shared/services/log';

const mongoConnectionParams =
    process.env.LOCAL_MONGO === 'true'
        ? `mongodb://root:example@localhost:27017/cache?authSource=admin`
        : process.env.MONGO_URL;

if (!mongoConnectionParams) {
    throw new Error('MongoDB connection URL is not configured. Please set MONGO_URL environment variable.');
}

const connectionOptions: mongoose.ConnectOptions = {
    maxPoolSize: 50,
    minPoolSize: 10,
    connectTimeoutMS: 100000,
    socketTimeoutMS: 60000,
    serverSelectionTimeoutMS: 100000,
    maxIdleTimeMS: 30000,
    retryWrites: true,
    w: 'majority',
};

export const cacheMongoose = mongoose.createConnection(mongoConnectionParams, connectionOptions);

cacheMongoose.on('connected', () => {
    log('MongoDB cache connection established successfully');
});

cacheMongoose.on('error', (err) => {
    log('MongoDB cache connection error:', err);
});

cacheMongoose.on('disconnected', () => {
    log('MongoDB cache connection disconnected');
});

process.on('SIGINT', async () => {
    try {
        await cacheMongoose.close();
        log('MongoDB cache connection closed through app termination');
        process.exit(0);
    } catch (err) {
        log('Error closing MongoDB cache connection:', err);
        process.exit(1);
    }
});
