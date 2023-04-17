import type { IDuck, TLocation } from '../config/types';
import { duckLocationModel, duckTempLocationModel } from '../database';
import { isReadonly } from '../utils';

const duckLocationsRepository = {
    async create({
        duck,
        currentHeight,
        ownerLastLocation,
        meta,
    }: {
        duck: IDuck;
        currentHeight: number;
        ownerLastLocation: TLocation;
        meta: { direction: number };
    }): Promise<void> {
        if (isReadonly()) {
            return;
        }
        const createdAt = new Date();

        duckLocationModel.create({
            duckId: duck.assetId,
            ownerAddress: duck.owner,
            currentLocation: duck.currentLocation,
            createdAt,
            blockchainHeight: currentHeight,
            direction: meta.direction,
            meta,
        });

        await duckTempLocationModel.updateOne(
            { duckId: duck.assetId },
            {
                duckId: duck.assetId,
                ownerAddress: duck.owner,
                currentLocation: duck.currentLocation,
                nextLocation: duck.nextLocation,
                ownerLocation: ownerLastLocation,
                createdAt,
                blockchainHeight: currentHeight,
                direction: meta.direction,
                meta,
            },
            { upsert: true },
        );
    },

    transaction() {
        let operationsCount = 0;
        const ducksLocationsBulkOp = duckLocationModel.collection.initializeUnorderedBulkOp();
        const ducksTempLocationsBulkOp = duckTempLocationModel.collection.initializeUnorderedBulkOp();

        return {
            delete(filter: { duckId?: string; ownerAddress?: string }) {
                operationsCount++;
                ducksLocationsBulkOp.find(filter).delete();
                ducksTempLocationsBulkOp.find(filter).delete();
            },
            upsert(
                filter: { duckId?: string; ownerAddress?: string },
                {
                    duck,
                    currentHeight,
                    ownerLastLocation,
                    meta,
                }: {
                    duck: IDuck;
                    currentHeight: number;
                    ownerLastLocation: TLocation;
                    meta: { direction: number };
                },
            ) {
                operationsCount++;

                const createdAt = new Date();

                ducksLocationsBulkOp.insert({
                    duckId: duck.assetId,
                    ownerAddress: duck.owner,
                    currentLocation: duck.currentLocation,
                    createdAt,
                    blockchainHeight: currentHeight,
                    direction: meta.direction,
                    meta,
                });
                ducksTempLocationsBulkOp
                    .find(filter)
                    .upsert()
                    .update({
                        $set: {
                            duckId: duck.assetId,
                            ownerAddress: duck.owner,
                            currentLocation: duck.currentLocation,
                            nextLocation: duck.nextLocation,
                            ownerLocation: ownerLastLocation,
                            createdAt,
                            blockchainHeight: currentHeight,
                            direction: meta.direction,
                            meta,
                        },
                    });
            },
            async commit(): Promise<void> {
                if (isReadonly() || operationsCount === 0) {
                    return;
                }
                await Promise.all([ducksLocationsBulkOp.execute(), ducksTempLocationsBulkOp.execute()]);
            },
        };
    },
};

export default duckLocationsRepository;
