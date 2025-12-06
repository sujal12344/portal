import axios, { AxiosError } from 'axios';
import { configService } from '../../../../../cache-common/ConfigService';
import { Nft, NftsModel } from '../../../../../cache-common/models';
import {
    getDuckColor,
    getDuckGeneration,
    getGenesTemplate,
    isBull,
    isCanine,
    isDuck,
    isEagle,
    isFeline,
    isMutant,
    isTurtle,
} from '../../../domain/ducks';
import { getNftType } from '../../../domain/nfts';
import bullsRepository from '../../../repositories/bulls';
import caninesRepository from '../../../repositories/canine';
import ducksRepository from '../../../repositories/ducks';
import felinesRepository from '../../../repositories/feline';
import nftsRepository from '../../../repositories/nfts';
import turtlesRepository from '../../../repositories/turtles';
import { sendMessage } from '../../../services/telegram';
import eaglesRepository from '../../../repositories/eagles';
import { AnimalPrefixes } from '../../../../../cache-common/types';
import mutantsRepository from '../../../repositories/mutants';
import { normalizeFunc } from '../../../domain/mutants';

const BATCH_SIZE = 100;

type AssetResponse = {
    key: string;
    value: string;
};

const NODE_URL = configService.getValue('NODE_URL');
const DUCK_BREEDER_DAPP_ADDRESS = configService.getValue('DUCK_BREEDER_DAPP_ADDRESS');
const TURTLES_BREEDER_DAPP_ADDRESS = configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS');
const MUTANT_BREEDING_DAPP_ADDRESS = configService.getValue('MUTANT_BREEDING_DAPP_ADDRESS');
const CANINES_BREEDER_DAPP_ADDRESS = configService.getValue('CANINES_BREEDER_DAPP_ADDRESS');
const FELINES_BREEDER_DAPP_ADDRESS = configService.getValue('FELINES_BREEDER_DAPP_ADDRESS');
const EAGLES_BREEDER_DAPP_ADDRESS = configService.getValue('EAGLES_BREEDER_DAPP_ADDRESS');
const BULLS_BREEDER_DAPP_ADDRESS = configService.getValue('BULLS_BREEDER_DAPP_ADDRESS');

function getAssetId(str) {
    const regex = /^asset_(.*?)_children$/;
    const match = str.match(regex);
    const blacklistedRegex = /^(.*?)_blacklisted$/;

    if (match && !blacklistedRegex) {
        return match[1];
    }

    return null;
}

async function processNftsWithNoProps() {
    const noPropsNfts = await nftsRepository.getNftsWithNoProps();

    if (noPropsNfts.length === 0) {
        console.log('All nfts have props');
        return;
    }
    const assetIds = noPropsNfts.map((nft) => nft.assetId);

    for (let i = 0; i < assetIds.length; i += BATCH_SIZE) {
        const batch = assetIds.slice(i, i + BATCH_SIZE);
        console.log('Processing batch:', batch);
        await processBatch(batch);
    }
}

async function processAnimal({ animal, repository, lastIssuedNumber }) {
    if (isMutant({ name: animal.name })) {
        const genesTemplate = normalizeFunc(animal.description);
        const color = getDuckColor(animal.description);
        const generation = getDuckGeneration(animal.description);
        const genotype = `${genesTemplate}`;
        const issueNumber = lastIssuedNumber + 1;
        const props = {
            assetId: animal.assetId,
            color,
            genotype,
            generation,
            genesTemplate,
            issueNumber,
            description: animal.description,
        };

        await repository(props);

        return {
            name: animal.description,
            assetId: animal.assetId,
        };
    } else {
        const genesTemplate = getGenesTemplate(animal.name);
        const color = getDuckColor(animal.name);
        const generation = getDuckGeneration(animal.name);
        const genotype = `${genesTemplate}-${generation}`;
        const issueNumber = lastIssuedNumber + 1;

        const props = {
            assetId: animal.assetId,
            color,
            genotype,
            generation,
            genesTemplate,
            issueNumber,
        };

        await repository(props);

        return {
            name: animal.name,
            assetId: animal.assetId,
        };
    }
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
                if (isMutant({ name })) {
                    await processAnimal({
                        animal: process,
                        repository: mutantsRepository.processAnimalProps,
                        lastIssuedNumber: await mutantsRepository.getLastIssuedNumber(),
                    });
                }
                if (isEagle({ name })) {
                    await processAnimal({
                        animal: process,
                        repository: eaglesRepository.processAnimalProps,
                        lastIssuedNumber: await eaglesRepository.getLastIssuedNumber(),
                    });
                }
                if (isBull({ name })) {
                    await processAnimal({
                        animal: process,
                        repository: bullsRepository.processAnimalProps,
                        lastIssuedNumber: await bullsRepository.getLastIssuedNumber(),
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
        type: { $in: Object.values(AnimalPrefixes) },
    });

    const urls = {
        duck: `${NODE_URL}/addresses/data/${DUCK_BREEDER_DAPP_ADDRESS}?matches=.%2A(_children).%2A`,
        turtle: `${NODE_URL}/addresses/data/${TURTLES_BREEDER_DAPP_ADDRESS}?matches=.%2A(_children).%2A`,
        mutant: `${NODE_URL}/addresses/data/${MUTANT_BREEDING_DAPP_ADDRESS}?matches=.%2A(_children).%2A`,
        canine: `${NODE_URL}/addresses/data/${CANINES_BREEDER_DAPP_ADDRESS}?matches=.%2A(_children).%2A`,
        feline: `${NODE_URL}/addresses/data/${FELINES_BREEDER_DAPP_ADDRESS}?matches=.%2A(_children).%2A`,
        eagle: `${NODE_URL}/addresses/data/${EAGLES_BREEDER_DAPP_ADDRESS}?matches=.%2A(_children).%2A`,
        bull: `${NODE_URL}/addresses/data/${BULLS_BREEDER_DAPP_ADDRESS}?matches=.%2A(_children).%2A`,
    };

    const [responseDuck, responseTurtle, responseMutant, responseCanine, responseFeline, responseEagle, responseBull] =
        await Promise.all([
            axios.get<Array<AssetResponse>>(urls.duck),
            axios.get<Array<AssetResponse>>(urls.turtle),
            axios.get<Array<AssetResponse>>(urls.mutant),
            axios.get<Array<AssetResponse>>(urls.canine),
            axios.get<Array<AssetResponse>>(urls.feline),
            axios.get<Array<AssetResponse>>(urls.eagle),
            axios.get<Array<AssetResponse>>(urls.bull),
        ]);
    const nftsAssetIds = nfts.map((value) => value.assetId);

    if (
        responseDuck?.data ||
        responseTurtle?.data ||
        responseMutant?.data ||
        responseCanine?.data ||
        responseFeline?.data ||
        responseEagle?.data ||
        responseBull?.data
    ) {
        console.log('==== Starting update nft ====');

        const arrayDuck = responseDuck.data?.filter((value) => !nftsAssetIds.includes(getAssetId(value.key))) || [];
        const arrayTurtle = responseTurtle.data?.filter((value) => !nftsAssetIds.includes(getAssetId(value.key))) || [];
        const arrayMutant = responseMutant.data?.filter((value) => !nftsAssetIds.includes(getAssetId(value.key))) || [];
        const arrayCanine = responseCanine.data?.filter((value) => !nftsAssetIds.includes(getAssetId(value.key))) || [];
        const arrayFeline = responseFeline.data?.filter((value) => !nftsAssetIds.includes(getAssetId(value.key))) || [];
        const arrayEagle = responseEagle.data?.filter((value) => !nftsAssetIds.includes(getAssetId(value.key))) || [];
        const arrayBull = responseBull.data?.filter((value) => !nftsAssetIds.includes(getAssetId(value.key))) || [];

        console.log(
            `Duck: ${arrayDuck.length} \n
            Turtle: ${arrayTurtle.length} \n
            Mutant: ${arrayMutant.length} \n
            Canine: ${arrayCanine.length} \n
            Feline: ${arrayFeline.length} \n
            Eagle: ${arrayEagle.length} \n
            Bull: ${arrayBull.length}`,
        );

        const arrayAssetIds = [
            ...arrayDuck,
            ...arrayTurtle,
            ...arrayMutant,
            ...arrayCanine,
            ...arrayFeline,
            ...arrayBull,
        ];
        const uniqueAssetIds = Array.from(
            new Set(arrayAssetIds.map((value) => getAssetId(value.key)).filter((id) => id !== null)),
        );

        if (uniqueAssetIds.length === 0) {
            console.log("No nfts need to be updated. Checking Nfts that don't have props");
            await processNftsWithNoProps();
            console.log('Nfts props updated');
            return;
        }

        for (let i = 0; i < uniqueAssetIds.length; i += BATCH_SIZE) {
            const batch = uniqueAssetIds.slice(i, i + BATCH_SIZE);
            console.log('Processing batch:', batch);
            await processBatch(batch);
        }

        console.log('==== All batches have been processed - Update ====');
    }
};

export default processUpdateNft;
