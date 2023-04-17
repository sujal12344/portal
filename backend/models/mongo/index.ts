import mongoose from 'mongoose';

const mongoConnectionParams =
    process.env.LOCAL_MONGO === 'true'
        ? `mongodb://root:example@localhost:27017/cache?authSource=admin`
        : process.env.MONGO_URL;
console.log(mongoConnectionParams);

export const cacheMongoose = mongoose.createConnection(mongoConnectionParams);
