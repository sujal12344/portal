import axios, { AxiosError } from 'axios';
import nftsRepository from '../../repositories/nfts';
import { configService } from '../../../../cache-common/ConfigService';
import turtlesRepository from '../../repositories/turtles';
import {
    getDuckColor,
    getDuckGeneration,
    getGenesTemplate,
    isAnimal,
    isCanine,
    isDuck,
    isFeline,
    isTurtle,
} from '../../domain/ducks';
import ducksRepository from '../../repositories/ducks';
import { getNftType } from '../../domain/nfts';
import { Nft } from '../../../../cache-common/models';
import { sendMessage } from '../../services/telegram';
import felinesRepository from '../../repositories/feline';
import caninesRepository from '../../repositories/canine';

const BATCH_SIZE = 100;

type AssetResponse = {
    key: string;
    value: string;
};

const NODE_URL = configService.getValue('NODE_URL');
const DUCK_BREEDER_DAPP_ADDRESS = configService.getValue('DUCK_BREEDER_DAPP_ADDRESS');
const TURTLES_BREEDER_DAPP_ADDRESS = configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS');
const CANINES_BREEDER_DAPP_ADDRESS = configService.getValue('CANINES_BREEDER_DAPP_ADDRESS');
const FELINES_BREEDER_DAPP_ADDRESS = configService.getValue('FELINES_BREEDER_DAPP_ADDRESS');

function getAssetId(str) {
    const regex = /^asset_(.*?)_children$/;
    const match = str.match(regex);

    if (match) {
        return match[1];
    }

    return null;
}

async function processAnimal({ animal, repository, lastIssuedNumber }) {
    const genesTemplate = getGenesTemplate(animal.name);
    const color = getDuckColor(animal.name);
    const generation = getDuckGeneration(animal.name);
    const genotype = `${genesTemplate}-${generation}`;
    const issueNumber = lastIssuedNumber + 1;

    await repository({
        assetId: animal.assetId,
        color,
        genotype,
        generation,
        genesTemplate,
        issueNumber,
    });

    return {
        name: animal.name,
        assetId: animal.assetId,
    };
}

async function processCreateNft(process) {
    const { name, assetId, issuer, originTransactionId, issueHeight, issueTimestamp: createdAt } = process;
    const type = getNftType(name, issuer);

    await nftsRepository.upsertOne({
        assetId,
        issueHeight,
        issuer,
        name,
        type,
        createdAt: new Date(createdAt),
        originTransactionId,
    });

    return {
        name,
        assetId,
        issuer,
        originTransactionId,
        issueHeight,
        createdAt,
    };
}

const processBatch = async (batch) => {
    try {
        const data = [];
        const processes = await axios.post<Array<Nft & { issueTimestamp: number }>>(NODE_URL + '/assets/details', {
            ids: batch,
        });

        if (processes.data) {
            for (const process of processes.data) {
                const { name, assetId } = process;

                const nft = await nftsRepository.getNftByAssetId(assetId);
                if (!nft) {
                    const response = await processCreateNft(process);
                    console.log('New NFT has been created:', response);
                    data.push(response);
                }

                if (isDuck({ name })) {
                    await processAnimal({
                        animal: process,
                        repository: ducksRepository.processDuckProps,
                        lastIssuedNumber: await ducksRepository.getLastIssuedNumber(),
                    });
                }
                if (isTurtle({ name })) {
                    await processAnimal({
                        animal: process,
                        repository: turtlesRepository.processTurtleProps,
                        lastIssuedNumber: await turtlesRepository.getLastIssuedNumber(),
                    });
                }
                if (isCanine({ name })) {
                    await processAnimal({
                        animal: process,
                        repository: caninesRepository.processAnimalProps,
                        lastIssuedNumber: await caninesRepository.getLastIssuedNumber(),
                    });
                }
                if (isFeline({ name })) {
                    await processAnimal({
                        animal: process,
                        repository: felinesRepository.processAnimalProps,
                        lastIssuedNumber: await felinesRepository.getLastIssuedNumber(),
                    });
                }
            }
        }

        if (data.length > 0 && process.env.NODE_ENV === 'production') {
            console.log('SYNCING DATA STARTED');
            const messageText = data.map((value) => ({ assetId: value.assetId, name: value.name }));
            sendMessage({
                text: `New NFT's have been created, please manually define an owner: ${JSON.stringify(messageText)}`,
            });
            console.log('SYNCING DATA FINISHED');
        }
    } catch (err) {
        const error = err as AxiosError;
        console.error('Error on update nft', error.config);
    }
};
const processUpdateNft = async () => {
    const nfts = await nftsRepository.getAllNftProps({
        type: { $in: ['DUCK', 'TRTL'] },
    });
    const ducks = await ducksRepository.getAllDuckProps({});
    const turtles = await turtlesRepository.getAllTurtlesProps({});
    const canines = await caninesRepository.getAllCaninesProps({});
    const felines = await felinesRepository.getAllFelinesProps({});

    const urlDucks = `${NODE_URL}/addresses/data/${DUCK_BREEDER_DAPP_ADDRESS}?matches=.%2A(_children).%2A`;
    const urlTurtle = `${NODE_URL}/addresses/data/${TURTLES_BREEDER_DAPP_ADDRESS}?matches=.%2A(_children).%2A`;
    const urlCanine = `${NODE_URL}/addresses/data/${CANINES_BREEDER_DAPP_ADDRESS}?matches=.%2A(_children).%2A`;
    const urlFeline = `${NODE_URL}/addresses/data/${FELINES_BREEDER_DAPP_ADDRESS}?matches=.%2A(_children).%2A`;

    const responseDuck = await axios.get<Array<AssetResponse>>(urlDucks);
    const responseTurtle = await axios.get<Array<AssetResponse>>(urlTurtle);
    const responseCanine = await axios.get<Array<AssetResponse>>(urlCanine);
    const responseFeline = await axios.get<Array<AssetResponse>>(urlFeline);

    const nftsAssetIds = nfts.map((value) => value.assetId);
    if (responseDuck?.data || responseTurtle?.data || responseCanine?.data || responseFeline?.data) {
        console.log('==== Starting update nft ====');
        const arrayDuck = responseDuck.data?.filter((value) => !nftsAssetIds.includes(getAssetId(value.key)));
        const arrayTurtle = responseTurtle.data?.filter((value) => !nftsAssetIds.includes(getAssetId(value.key)));
        const arrayCanine = responseCanine.data?.filter((value) => !nftsAssetIds.includes(getAssetId(value.key)));
        const arrayFeline = responseFeline.data?.filter((value) => !nftsAssetIds.includes(getAssetId(value.key)));

        const assetIdDuck = ducks.map((value) => value.assetId);
        const arrayDuckNft = nftsAssetIds.filter((value) => !assetIdDuck.includes(value));

        const assetIdTurtle = turtles.map((value) => value.assetId);
        const arrayTurtleNft = nftsAssetIds.filter((value) => !assetIdTurtle.includes(value));

        const assetIdCanine = canines.map((value) => value.assetId);
        const arrayCanineNft = nftsAssetIds.filter((value) => !assetIdCanine.includes(value));

        const assetIdFeline = felines.map((value) => value.assetId);
        const arrayFelineNft = nftsAssetIds.filter((value) => !assetIdFeline.includes(value));

        console.log(
            `Duck: ${arrayDuck.length} \nTurtle: ${arrayTurtle.length} \nCanine: ${arrayCanine.length} \nFeline: ${arrayFeline.length}`,
        );
        const arrayAssetIds = [...arrayDuck, ...arrayTurtle, ...arrayCanine, ...arrayFeline];

        const setAssetId = new Set([
            ...arrayAssetIds.map((value) => getAssetId(value.key)),
            ...arrayDuckNft,
            ...arrayTurtleNft,
            ...arrayCanineNft,
            ...arrayFelineNft,
        ]);

        const uniqueAssetIds = Array.from(setAssetId);

        for (let i = 0; i < uniqueAssetIds.length; i += BATCH_SIZE) {
            const batch = uniqueAssetIds.slice(i, i + BATCH_SIZE);
            console.log('Processing batch:', batch);
            await processBatch(batch);
        }

        console.log('==== All batches have been processed - Update ====');
    }
};

export default processUpdateNft;
