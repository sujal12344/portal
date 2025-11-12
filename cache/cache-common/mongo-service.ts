import mongoose, { Mongoose } from 'mongoose';

import { configService } from './ConfigService';

let attempts = 0;
let connectionPromise;

const CONNECTION_CREDS = {
    host: process.env.MONGO_HOST || configService.getValue(`MONGO_HOST`) || 'localhost',
    port: process.env.MONGO_PORT || configService.getValue(`MONGO_PORT`) || '27017',
    db: process.env.MONGO_DB || configService.getValue(`MONGO_DB`) || 'cache',
    username: process.env.MONGO_USER || configService.getValue(`MONGO_USER`) || 'root',
    password: process.env.MONGO_PASS || configService.getValue(`MONGO_PASS`) || 'example',
};

const connectMongoose = (): Promise<Mongoose> => {
    if (connectionPromise) {
        return connectionPromise;
    }

    connectionPromise = new Promise<Mongoose>((resolve) => {
        const { db, port, host, password, username } = CONNECTION_CREDS;

        const mongoUri =
            process.env.MONGO_URI || `mongodb://${username}:${password}@${host}:${port}/${db}?authSource=admin`;

        const connect = async () =>
            mongoose
                .connect(mongoUri, {
                    maxPoolSize: 50,
                    minPoolSize: 10,
                    serverSelectionTimeoutMS: 10000,
                    socketTimeoutMS: 60000,
                    maxIdleTimeMS: 30000,
                })
                .catch((err) => {
                    const retrySeconds = 5;
                    console.log(
                        `MongoDB connection unsuccessful (will retry #${++attempts} after ${retrySeconds} seconds):`,
                        err,
                    );
                    setTimeout(connect, retrySeconds * 1000);
                });

        connect().then(() => {
            console.log('MongoDB is connected');
            resolve(mongoose);
        });
    });

    return connectionPromise;
};

export default connectMongoose;
