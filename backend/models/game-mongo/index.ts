import mongoose from 'mongoose';

export default async function connectGameMongoose(): Promise<void> {
    await mongoose.connect(
        process.env.LOCAL_MONGO === 'true'
            ? `mongodb://root:example@localhost:27017/game?authSource=admin`
            : process.env.GAME_MONGO_URL,
    );
}
