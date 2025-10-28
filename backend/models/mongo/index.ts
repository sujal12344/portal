import mongoose from 'mongoose';
import { log } from '$shared/services/log';

const mongoConnectionParams = `mongodb://wavesadmin:APfoj2j8f89hso@mongo-ducks-htz-fsn1-1.wvservices.com:27018/testnet-staging?authSource=admin&proxyHost=bastion-ducks-htz-fsn1-1.wvservices.com&proxyUsername=access&proxyPort=14665&proxyPassword=Foke902ue9fioeg`;

if (!mongoConnectionParams) {
    throw new Error('MongoDB connection URL is not configured. Please set MONGO_URL environment variable.');
}

const connectionOptions: mongoose.ConnectOptions = {
    maxPoolSize: 50,
    minPoolSize: 10,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 60000,
    serverSelectionTimeoutMS: 10000,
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
