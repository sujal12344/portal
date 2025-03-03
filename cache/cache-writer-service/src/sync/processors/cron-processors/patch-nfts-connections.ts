import axios from 'axios';
import { configService } from '../../../../../cache-common/ConfigService';
import { StateData } from '../../../types';
import { ItemsBoosterModel, NftsModel } from '../../../../../cache-common/models';
import { AnimalPrefixes } from '../../../../../cache-common/types';
import ducksRepository from '../../../repositories/ducks';
import turtlesRepository from '../../../repositories/turtles';
import caninesRepository from '../../../repositories/canine';
import eaglesRepository from '../../../repositories/eagles';
import felinesRepository from '../../../repositories/feline';
import mutantsRepository from '../../../repositories/mutants';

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
        const connectedNfts = await fetchData();
        connectedNfts.map(async ({ key, value }) => {
            const itemType = key.replace(/^[^_]*(_.*)"/, '$1');
            const animalId = key.split('_')[0];
            const connectedAt = new Date();
            const assetId = value as string;

            await upsertConnections(assetId, animalId, itemType, connectedAt);
        });
    } catch (error) {
        console.error('nft not found', error);
    }
};

const upsertConnections = async (assetId: string, animalId: string, itemType: string, connectedAt: Date) => {
    try {
        const assetIds = [assetId, animalId];
        const nftsData = await NftsModel.find({ assetId: { $in: assetIds } }).exec();
        if (nftsData.length !== 2) return; // simple check to avoid fetch data for testenv
        const animalType = nftsData.find((data) =>
            Object.values(AnimalPrefixes).includes(data.type as AnimalPrefixes),
        ).type;
        const itemName = nftsData.find((data) => data.type === 'ARTEFACT').name;
        const itemBoosterData = await ItemsBoosterModel.findOne({ name: itemName }).exec();
        const boostValue = itemBoosterData.value;

        const connectionsModelMap = {
            [AnimalPrefixes.DUCK]: ducksRepository,
            [AnimalPrefixes.TRTL]: turtlesRepository,
            [AnimalPrefixes.CANI]: caninesRepository,
            [AnimalPrefixes.FELI]: felinesRepository,
            [AnimalPrefixes.MTNT]: mutantsRepository,
            [AnimalPrefixes.EAGL]: eaglesRepository,
        };

        const repository = connectionsModelMap[animalType as AnimalPrefixes];

        await repository.upsertConnection({ assetId, animalId, type: itemType, connectedAt, boostValue });
    } catch (error) {
        console.error('Some data not found', error, `itemId: ${assetId}, animalId: ${animalId}`);
    }
};

export default patchNftsConnections;
