import { connection } from 'mongoose';
import { IDuck } from '../config/types';
import { RentalDucks } from '../database/models/rental-ducks';
import { DuckHuntParams } from '../types';

const huntDucksRepository = {
    async getRentalDuck(duckId: string): Promise<RentalDucks> {
        return connection.collection('rental-ducks').findOne({ duckId }) as unknown as RentalDucks;
    },

    async getAllRentalDucks(): Promise<RentalDucks[]> {
        return connection.collection('rental-ducks').find({}).toArray() as unknown as RentalDucks[];
    },

    async saveDuckHuntProperties(ducks: Partial<RentalDucks & DuckHuntParams & IDuck>[]) {
        if (!ducks.length) {
            return;
        }
        return connection.collection('rental-ducks').bulkWrite(
            ducks.map((duck) => ({
                updateOne: {
                    filter: { duckId: duck.duckId },
                    update: {
                        $set: {
                            rarity: duck.rarity,
                            eggProduction: duck.eggProduction,
                            huntPower: duck.huntPower,
                            dailyLimit: duck.dailyLimit,
                            initialTotalCapacity: duck.initialTotalCapacity,
                            totalCapacity: duck.totalCapacity,
                            laidEggs: duck.laidEggs,
                        },
                    },
                    upsert: true,
                },
            })),
        );
    },
};

export default huntDucksRepository;
