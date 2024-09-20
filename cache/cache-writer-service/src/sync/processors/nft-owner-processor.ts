import axios from 'axios';
import { configService } from '../../../../cache-common/ConfigService';
import nftsRepository from '../../repositories/nfts';

const NODE_URL = configService.getValue('NODE_URL');

const BREEDING_BABY_DUCKS_DAPP_ADDRESS = configService.getValue('BREEDING_BABY_DUCKS_DAPP_ADDRESS');
const DUCK_INCUBATOR_DAPP_ADDRESS = configService.getValue('DUCK_INCUBATOR_DAPP_ADDRESS');
const TURTLES_INCUBATOR_DAPP_ADDRESS = configService.getValue('TURTLES_INCUBATOR_DAPP_ADDRESS');
const CANINES_INCUBATOR_DAPP_ADDRESS = configService.getValue('CANINES_INCUBATOR_DAPP_ADDRESS');
const FELINES_INCUBATOR_DAPP_ADDRESS = configService.getValue('FELINES_INCUBATOR_DAPP_ADDRESS');
const DUCK_BREEDER_DAPP_ADDRESS = configService.getValue('DUCK_BREEDER_DAPP_ADDRESS');
const TURTLES_BREEDER_DAPP_ADDRESS = configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS');
const MUTANT_BREEDING_DAPP_ADDRESS = configService.getValue('MUTANT_BREEDING_DAPP_ADDRESS');
const CANINES_BREEDING_DAPP_ADDRESS = configService.getValue('CANINES_BREEDER_DAPP_ADDRESS');
const FELINES_BREEDING_DAPP_ADDRESS = configService.getValue('FELINES_BREEDER_DAPP_ADDRESS');

const ANIMAL_ISSUER_DAPPS = [
    BREEDING_BABY_DUCKS_DAPP_ADDRESS,
    DUCK_INCUBATOR_DAPP_ADDRESS,
    TURTLES_INCUBATOR_DAPP_ADDRESS,
    CANINES_INCUBATOR_DAPP_ADDRESS,
    FELINES_INCUBATOR_DAPP_ADDRESS,
    DUCK_BREEDER_DAPP_ADDRESS,
    TURTLES_BREEDER_DAPP_ADDRESS,
    MUTANT_BREEDING_DAPP_ADDRESS,
    CANINES_BREEDING_DAPP_ADDRESS,
    FELINES_BREEDING_DAPP_ADDRESS,
];
// TODO: Implement this to lootboxes and rebirths dapps
async function fetchAnimalOwnerData(issuerDapps: string[]) {
    // Items don't have a easy key to find.
    try {
        const allData = [];
        for (const address of issuerDapps) {
            const url = `${NODE_URL}/addresses/data/${address}?matches=.%2A(_di).%2A`;
            const response = await axios.get(url);

            allData.push(...response.data);
        }

        return allData;
    } catch (error) {
        console.error(`Error fetching nft owner data`, error);
        throw error;
    }
}

async function proccessOwner(nftWithoutOwner, ownerData) {
    const itemKey = ownerData.find((item) => item.value === nftWithoutOwner.assetId);
    console.log(nftWithoutOwner);
    try {
        if (itemKey) {
            const nftOwner = itemKey.key.split('_')[0];
            const nftId = itemKey.value;
            nftsRepository.setOwner(nftId, nftOwner);
        }
    } catch (err) {
        console.error(err);
    }
}

const animalNftsOwnerProcessor = async () => {
    console.log('Starting sync owner processor for all Animals');

    try {
        const [animals, ownerData] = await Promise.all([
            nftsRepository.getNftWithoutOwner(),
            fetchAnimalOwnerData(ANIMAL_ISSUER_DAPPS),
        ]);

        await Promise.all(animals.map((animal) => proccessOwner(animal, ownerData))).then(() =>
            console.log('All Animals Owner are defined.'),
        );
    } catch (err) {
        console.error('ERROR on fetch Owner for animal', err);
    }
};

const nftsOwnerProcessor = async () => {
    console.log('=== NFT Owner Processor ===');
    try {
        await Promise.all([animalNftsOwnerProcessor()]);
        console.log('=== All NFTS Owner are defined');
    } catch (err) {
        console.error('ERROR on fetch Owner for NFTS', err);
    }
};

export default nftsOwnerProcessor;
