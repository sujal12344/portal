import mongoose, { Mongoose } from 'mongoose';

import { configService } from '../config/ConfigService';
import { log } from '../utils';

let attempts = 0;

const CONNECTION_CREDS = {
    host: configService.getValue(`MONGO_HOST`) || 'localhost',
    port: configService.getValue(`MONGO_PORT`) || '27017',
    db: configService.getValue(`MONGO_DB`) || 'cache',
    username: configService.getValue(`MONGO_USER`) || 'root',
    password: configService.getValue(`MONGO_PASS`) || 'example',
};

class MongoService {
    mongoose: Mongoose;

    getMongoose = () => {
        return this.mongoose;
    };

    connectMongoose = async () => {
        const { db, port, host, password, username } = CONNECTION_CREDS;

        const mongoUri =
            process.env.MONGO_URI || `mongodb://${username}:${password}@${host}:${port}/${db}?authSource=admin`;
        log('MONGO URI:', mongoUri);

        await mongoose
            .connect(mongoUri)
            .then((instance) => {
                this.mongoose = instance;
                log('MongoDB is connected');
            })
            .catch((err) => {
                const retrySeconds = 5;
                log(`MongoDB connection unsuccessful (will retry #${++attempts} after ${retrySeconds} seconds):`, err);
                setTimeout(this.connectMongoose, retrySeconds * 1000);
            });

        return mongoose;
    };
}

const mongoService = new MongoService();

export default mongoService;
