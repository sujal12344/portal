import axios from 'axios';
import { configService } from '../../../../cache-common/ConfigService';
import nftsRepository from '../../repositories/nfts';
import { AnimalPrefixes } from '../../../../cache-common/types';
import flagsRepository from '../../repositories/flags';
import { time } from 'console';

const NODE_URL = configService.getValue('SYNC_NODE_URL');
const NODE2_URL = configService.getValue('NODE_URL');

const HUNT_DAPP_ADDRESS = configService.getValue('NEW_HUNT_DAPP_ADDRESS');
const GAME_DAPP_ADDRESS = configService.getValue('GAME_DAPP_ADDRESS');
const RENT_DAPP_ADDRESS = configService.getValue('RENT_DAPP_ADDRESS');
const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');
const VEGG_FARMING_DAPP_ADDRESS = configService.getValue('VEGG_FARMING_DAPP_ADDRESS');
const DUCK_FARMING_DAPP_ADDRESS = configService.getValue('DUCK_FARMING_DAPP_ADDRESS');
const TURTLE_FARMING_DAPP_ADDRESS = configService.getValue('TURTLES_FARMING_DAPP_ADDRESS');
const CANINE_FARMING_DAPP_ADDRESS = configService.getValue('CANINES_FARMING_DAPP_ADDRESS');
const FELINE_FARMING_DAPP_ADDRESS = configService.getValue('FELINES_FARMING_DAPP_ADDRESS');
const MUTANT_FARMING_DAPP_ADDRESS = configService.getValue('MUTANT_FARMING_DAPP_ADDRESS');

const DUCK_HOUSE_DAPP_ADDRESS = configService.getValue('DUCK_HOUSE_DAPP_ADDRESS');
const MEGA_DUCK_HOUSE_DAPP_ADDRESS = configService.getValue('MEGA_DUCK_HOUSE_DAPP_ADDRESS');
const XSTBLE_DAPP_ADDRESS = configService.getValue('XMAS_STBLE_DAPP_ADDRESS');
const ACCOUNT_BOOSTER_DAPP_ADDRESS = configService.getValue('ACCOUNT_BOOSTER_DAPP_ADDRESS');

const FARMING_DAPPS = [
    VEGG_FARMING_DAPP_ADDRESS,
    TURTLE_FARMING_DAPP_ADDRESS,
    CANINE_FARMING_DAPP_ADDRESS,
    FELINE_FARMING_DAPP_ADDRESS,
    MUTANT_FARMING_DAPP_ADDRESS,
];

const HOUSE_DAPPS = [DUCK_HOUSE_DAPP_ADDRESS, MEGA_DUCK_HOUSE_DAPP_ADDRESS, XSTBLE_DAPP_ADDRESS];

// House steps:
// FInd assetId -> assetId owner is the farmingDapp -> Checks all issuerDapps -> find the id in duckhouse dapp
// the id have the _duck_house sufix linked -> gets their value -> then the key with the previous value is the owner.

async function fetchAnimalOwnerData(nftId: string) {
    try {
        const distributionUrl = `${NODE_URL}/assets/${nftId}/distribution`;
        const animalOwnerData = await axios.get(distributionUrl);
        const owner = Object.keys(animalOwnerData.data)[0];
        if (owner) {
            if (owner === DUCK_FARMING_DAPP_ADDRESS) {
                const duckFarmingUrl = `${NODE_URL}/addresses/data/${DUCK_FARMING_DAPP_ADDRESS}?matches=.%2A(${nftId}_owner)$`;
                const response = await axios.get(duckFarmingUrl);
                const farmingOwner = response.data[0].value;
                for (const houseAddress of HOUSE_DAPPS) {
                    if (farmingOwner === houseAddress) {
                        const houseUrl = `${NODE_URL}/addresses/data/${houseAddress}?matches=.%2A(${nftId}_duck_house)$`;
                        const response = await axios.get(houseUrl);
                        const duckOnHouse = response.data[0].value;

                        const houseOwnerUrl = `${NODE_URL}/addresses/data/${houseAddress}?matches=.%2A(${duckOnHouse}_owner)$`;
                        const responseHouseOwner = await axios.get(houseOwnerUrl);
                        const duckOnHouseOwner = responseHouseOwner.data[0].value;

                        return duckOnHouseOwner;
                    }
                }

                if (farmingOwner) {
                    return farmingOwner;
                }
            }

            for (const address of FARMING_DAPPS) {
                if (owner === address) {
                    const url = `${NODE_URL}/addresses/data/${address}?matches=.%2A(${nftId}_owner)$`;
                    const response = await axios.get(url);
                    const farmingOwner = response.data[0];
                    if (farmingOwner) {
                        return farmingOwner.value;
                    }
                }
            }

            if (owner === RENT_DAPP_ADDRESS) {
                const url = `${NODE_URL}/addresses/data/${owner}?matches=.%2A(duck_${nftId}_owner)$`;
                const response = await axios.get(url);
                const rentOwner = response.data[0];
                if (rentOwner) {
                    return rentOwner.value;
                }
            }
            if (owner === AUCTION_DAPP_ADDRESS) {
                const url = `${NODE_URL}/addresses/data/${owner}?matches=.%2A(_lockedNFT)$`;
                const response = await axios.get(url);
                const auctionOwner = response.data.find((item) => item.value === nftId);

                if (auctionOwner) {
                    return auctionOwner.key.split('_')[1];
                }
            }
            if (owner === HUNT_DAPP_ADDRESS) {
                const url = `${NODE_URL}/addresses/data/${owner}?matches=.%2A(${nftId}_owner)$`;
                const response = await axios.get(url);
                const huntOwner = response.data[0];
                if (huntOwner) {
                    return huntOwner.value;
                }
            }

            if (owner === GAME_DAPP_ADDRESS) {
                const url = `${NODE_URL}/addresses/data/${owner}?matches=.%2A(address_.*_duck_${nftId}_artefact_mantle_artefactId_.*_status).%2A`;
                const response = await axios.get(url);
                const gameOwner = response.data[0]; // just wars for now i think
                if (gameOwner) {
                    return gameOwner.key.split('_')[1];
                }
            }
            for (const houseAddress of HOUSE_DAPPS) {
                if (owner === houseAddress) {
                    const houseOwnerUrl = `${NODE_URL}/addresses/data/${houseAddress}?matches=.%2A(${nftId}_owner)$`;
                    const responseHouseOwner = await axios.get(houseOwnerUrl);
                    const houseOwner = responseHouseOwner.data[0].value;

                    return houseOwner;
                }
            }
            if (owner === ACCOUNT_BOOSTER_DAPP_ADDRESS) {
                const url = `${NODE_URL}/addresses/data/${owner}?matches=.%2A(${nftId}_owner)$`;
                const response = await axios.get(url);
                const accountBoosterOwner = response.data[0];
                if (accountBoosterOwner) {
                    return accountBoosterOwner.value;
                }
            }

            return owner;
        }
        return 'BURNED';
    } catch (error) {
        console.error(`Error fetching nft owner data`, error);
        return '';
    }
}

async function proccessOwner(nftIdWithoutOwner: { assetId: string }) {
    const nftId = nftIdWithoutOwner.assetId;
    const nftOwner = await fetchAnimalOwnerData(nftId);

    if (nftOwner) {
        try {
            nftsRepository.setOwner(nftId, nftOwner);
        } catch (err) {
            console.error(err);
        }
    }
}

const animalNftsOwnerProcessor = async () => {
    console.log('Starting sync owner processor for all Animals');

    try {
        const [animalsWithoutOwner] = await Promise.all([
            nftsRepository.getNftsWithoutOwner([...Object.values(AnimalPrefixes), 'DUCKLING']),
        ]);
        const allAnimals = [...animalsWithoutOwner.map(({ assetId }) => ({ assetId }))];

        for (const animal of allAnimals) {
            try {
                await proccessOwner(animal);
            } catch (err) {
                console.error(`Error on fetch Owner for animal ${animal.assetId}`, err);
            }
        }

        //await Promise.all(allAnimals.map((animal) => proccessOwner(animal))).then(() =>
        //    console.log('All Animals Owner are defined.'),
        //);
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
