import axios from 'axios';
import { configService } from '../../../../../cache-common/ConfigService';
import { StateData } from '../../../types';
import {
    CanineConnectionModel,
    DuckConnectionModel,
    EagleConnectionModel,
    FelineConnectionModel,
    ItemsBoosterModel,
    MutantConnectionModel,
    NftsModel,
    TransactionDetailsModel,
    TurtleConnectionModel,
} from '../../../../../cache-common/models';
import { AnimalPrefixes } from '../../../../../cache-common/types';

const WEARABLES_DAPP_ADDRESS = configService.getValue('WEARABLES_DAPP_ADDRESS');
const NODE_URL = configService.getValue('NODE_URL');

const fetchData = async (): Promise<StateData[]> => {
    try {
        const response = await axios.get(
            `${NODE_URL}/addresses/data/${WEARABLES_DAPP_ADDRESS}?matches=%5E%28%3F%21%2E%2A%28_ART%7C_lastBoost%29%29%2E%2A%24`,
        ); //Matches result is !_ART.* || !_lastBoost
        return response.data;
    } catch (error) {
        console.error(`Error fetching data from patchNftsConnections`, error);
        throw error;
    }
};

const patchNftsConnections = async () => {
    try {
        const connectionTransactions = await TransactionDetailsModel.find(
            { 'invoke.dApp': WEARABLES_DAPP_ADDRESS },
            { invoke: 1, timestamp: 1 },
        ).lean();

        const connectedNfts = await fetchData();
        const nftsConnection = connectedNfts.map(({ key, value }) => {
            const itemType = key.split('_').slice(1, 3).join('_');
            const animalId = key.split('_')[0];
            const assetId = value as string;

            const transaction = connectionTransactions.find((tx) => {
                const payments = tx.invoke.payments || [];
                const hasAsset = payments.some((p) => p.assetId === assetId);
                const hasAnimal = payments.some((p) => p.assetId === animalId);
                return hasAsset && hasAnimal;
            });

            return {
                itemType,
                animalId,
                assetId,
                connectedAt: transaction ? transaction.timestamp : null,
            };
        });

        await upsertConnections(nftsConnection);
    } catch (error) {
        console.error('nft not found', error);
    }
};

const upsertConnections = async (nftsConnection) => {
    try {
        console.log(`Starting bulk upsert for ${nftsConnection.length} connections...`);

        // Create a unique set of assetIds and animalIds to fetch all required data at once
        const assetIds = [...new Set(nftsConnection.flatMap(({ assetId, animalId }) => [assetId, animalId]))];

        // Fetch corresponding NFT data from the database
        const nftsData = await NftsModel.find({ assetId: { $in: assetIds } }).exec();
        if (nftsData.length < 2) {
            console.warn('Insufficient NFT data found. Skipping upsert.');
            return;
        }

        const nftsMap = new Map(nftsData.map((data) => [data.assetId, data]));

        // Fetch all item names that need boost values
        const itemNames = [...new Set(nftsData.filter((data) => data.type === 'ARTEFACT').map((data) => data.name))];

        // Fetch item booster data in a single query
        const itemBoosters = await ItemsBoosterModel.find({ name: { $in: itemNames } }).exec();
        const itemBoostersMap = new Map(itemBoosters.map((item) => [item.name, item.value]));

        // Group bulk operations by animal type
        const bulkOperationsByType = nftsConnection.reduce((acc, { assetId, animalId, itemType, connectedAt }) => {
            const animalNFT = nftsMap.get(animalId);
            const itemNFT = nftsMap.get(assetId);

            if (!animalNFT || !itemNFT || itemNFT.type !== 'ARTEFACT') {
                console.warn(`Skipping invalid connection: assetId=${assetId}, animalId=${animalId}`);
                return acc;
            }

            const itemBoosterValue = itemBoostersMap.get(itemNFT.name) || 0; // Default to 0 if no booster found

            const idField = animalNFT.type === AnimalPrefixes.DUCK ? 'duckId' : 'animalId';

            const op = {
                updateOne: {
                    filter: { assetId, [idField]: animalId },
                    update: { $set: { type: itemType, connectedAt, boostValue: itemBoosterValue } },
                    upsert: true,
                },
            };

            // Group the operations by animalType
            if (!acc[animalNFT.type]) {
                acc[animalNFT.type] = [];
            }
            acc[animalNFT.type].push(op);
            return acc;
        }, {});

        if (Object.keys(bulkOperationsByType).length === 0) {
            console.warn('No valid operations to process. Exiting.');
            return;
        }

        const repositories = {
            [AnimalPrefixes.DUCK]: DuckConnectionModel,
            [AnimalPrefixes.TRTL]: TurtleConnectionModel,
            [AnimalPrefixes.CANI]: CanineConnectionModel,
            [AnimalPrefixes.FELI]: FelineConnectionModel,
            [AnimalPrefixes.MTNT]: MutantConnectionModel,
            [AnimalPrefixes.EAGL]: EagleConnectionModel,
        };

        // For each group, execute bulkWrite on the corresponding repository
        for (const [animalType, operations] of Object.entries(bulkOperationsByType)) {
            const repository = repositories[animalType];
            if (!repository) {
                console.error(`Repository not found for animalType: ${animalType}`);
                continue;
            }
            await repository.bulkWrite(operations);
            console.log(
                `Successfully upserted ${(operations as any).length} connections for animalType ${animalType}.`,
            );
        }
    } catch (error) {
        console.error('Some data not found', error);
    }
};

export default patchNftsConnections;
