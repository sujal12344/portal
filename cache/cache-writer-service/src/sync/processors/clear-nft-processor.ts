import axios, { AxiosError } from 'axios';
import getAllNfts from '../../services/nft-services/getAllNfts';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import batchUpdateNft from '../../services/nft-services/batchUpdateNft';
import batchRemoveNft from '../../services/nft-services/batchRemoveNft';
import { configService } from '../../../../cache-common/ConfigService';

const BATCH_SIZE = 100;
const ERROR_FILE_PATH = 'errorIds.json';

const NODE_URL = configService.getValue('NODE_URL');

interface AssetDetails {
    n: number;
}
interface Assets {
    [assetId: string]: AssetDetails;
}

const formatUpdates = (data: Assets) => {
    return Object.entries(data).map(([assetId, { n: issueNumber }]) => ({
        assetId,
        issueNumber,
    }));
};

const processNftClear = async (): Promise<void> => {
    try {
        console.log('=== Clearing nfts in batch ===');
        const allNfts = await getAllNfts();

        console.log({
            duck: allNfts.ducks.length,
            nft: allNfts.nfts.length,
            duckling: allNfts.ducklings.length,
            turtle: allNfts.turtles.length,
            muntant: allNfts.mutants.length,
            canine: allNfts.canines.length,
            feline: allNfts.felines.length,
        });

        const { ducklings, ducks, nfts, turtles, mutants } = allNfts;
        const allAssetIds = [...ducklings, ...ducks, ...nfts, ...turtles, ...mutants].map((nft) => nft.assetId);
        const uniqueAssetIds = Array.from(new Set(allAssetIds));

        const processBatch = async (batch) => {
            try {
                await axios.post(NODE_URL + '/assets/details', { ids: batch });

                await batchUpdateNft(batch);
            } catch (err) {
                const error = err as AxiosError;
                console.error('Error on assets/details', error.response?.data?.ids);
                if (error.response?.data?.ids) {
                    updateErrorFile(error.response.data.ids);
                    await batchRemoveNft(error.response.data.ids);
                }
            }
        };

        for (let i = 0; i < uniqueAssetIds.length; i += BATCH_SIZE) {
            const batch = uniqueAssetIds.slice(i, i + BATCH_SIZE);
            await processBatch(batch);
        }

        console.log('==== All batches have been processed - clear ====');
        return;
    } catch (error) {
        console.error('Error on processNftClear', error);
        const err = error as AxiosError;
        if (err.response?.data?.ids) {
            updateErrorFile(err.response.data.ids);
            await batchRemoveNft(err.response.data.ids);
        }
    }
};

function updateErrorFile(newIds: string[]): void {
    let existingIds: string[] = [];
    if (existsSync(ERROR_FILE_PATH)) {
        const data = readFileSync(ERROR_FILE_PATH, 'utf8');
        if (data) {
            try {
                existingIds = JSON.parse(data);
            } catch (error) {
                console.error('Erro ao analisar JSON:', error);
            }
        }
    }
    const updatedIds = existingIds.concat(newIds);
    writeFileSync(ERROR_FILE_PATH, JSON.stringify(updatedIds, null, 2));
}

export default processNftClear;
