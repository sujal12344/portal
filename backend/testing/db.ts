import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

let mongoServer: MongoMemoryServer | undefined = undefined;

export async function connect() {
    mongoServer = await MongoMemoryServer.create();
    const url = mongoServer.getUri();

    await mongoose.connect(url, {});
}

export async function closeDatabase() {
    if (mongoServer) {
        await mongoose.connection.dropDatabase();
        await mongoose.connection.close();
        await mongoServer.stop();
    }
}

export async function clearDatabase() {
    if (mongoServer) {
        const collections = mongoose.connection.collections;

        for (const key in collections) {
            const collection = collections[key];
            await collection.drop();
        }
    }
}
