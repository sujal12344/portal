import axios from 'axios';
import { configService } from '../../../../cache-common/ConfigService';
import nftsRepository from '../../repositories/nfts';

const NODE_URL = configService.getValue('SYNC_NODE_URL');

const HUNT_DAPP_ADDRESS = configService.getValue('NEW_HUNT_DAPP_ADDRESS');
const MANTLE_DAPP_ADDRESS = configService.getValue('MANTLE_DAPP_ADDRESS');
const RENT_DAPP_ADDRESS = configService.getValue('RENT_DAPP_ADDRESS');
const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');
const VEGG_FARMING_DAPP_ADDRESS = configService.getValue('VEGG_FARMING_DAPP_ADDRESS');
const DUCK_FARMING_DAPP_ADDRESS = configService.getValue('DUCK_FARMING_DAPP_ADDRESS');
const TURTLE_FARMING_DAPP_ADDRESS = configService.getValue('TURTLES_FARMING_DAPP_ADDRESS');
const CANINE_FARMING_DAPP_ADDRESS = configService.getValue('CANINES_FARMING_DAPP_ADDRESS');
const FELINE_FARMING_DAPP_ADDRESS = configService.getValue('FELINES_FARMING_DAPP_ADDRESS');
const MUTANT_FARMING_DAPP_ADDRESS = configService.getValue('MUTANT_FARMING_DAPP_ADDRESS');
const EAGLES_FARMING_DAPP_ADDRESS = configService.getValue('EAGLES_FARMING_DAPP_ADDRESS');
const BULLS_FARMING_DAPP_ADDRESS = configService.getValue('BULLS_FARMING_DAPP_ADDRESS');

const DUCK_REBIRTH_DAPP_ADDRESS = configService.getValue('DUCK_REBIRTH_DAPP_ADDRESS');
const TURTLE_REBIRTH_DAPP_ADDRESS = configService.getValue('TURTLE_REBIRTH_DAPP_ADDRESS');
const CANINE_REBIRTH_DAPP_ADDRESS = configService.getValue('CANINE_REBIRTH_DAPP_ADDRESS');
const FELINE_REBIRTH_DAPP_ADDRESS = configService.getValue('FELINE_REBIRTH_DAPP_ADDRESS');
const EAGLE_REBIRTH_DAPP_ADDRESS = configService.getValue('EAGLE_REBIRTH_DAPP_ADDRESS');
const BULL_REBIRTH_DAPP_ADDRESS = configService.getValue('BULL_REBIRTH_DAPP_ADDRESS');

const DUCK_HOUSE_DAPP_ADDRESS = configService.getValue('DUCK_HOUSE_DAPP_ADDRESS');
const MEGA_DUCK_HOUSE_DAPP_ADDRESS = configService.getValue('MEGA_DUCK_HOUSE_DAPP_ADDRESS');
const XSTBLE_DAPP_ADDRESS = configService.getValue('XMAS_STBLE_DAPP_ADDRESS');
const ACCOUNT_BOOSTER_DAPP_ADDRESS = configService.getValue('ACCOUNT_BOOSTER_DAPP_ADDRESS');
const WEARABLES_DAPP_ADDRESS = configService.getValue('WEARABLES_DAPP_ADDRESS');

const FARMING_DAPPS = [
    VEGG_FARMING_DAPP_ADDRESS,
    TURTLE_FARMING_DAPP_ADDRESS,
    CANINE_FARMING_DAPP_ADDRESS,
    FELINE_FARMING_DAPP_ADDRESS,
    MUTANT_FARMING_DAPP_ADDRESS,
    EAGLES_FARMING_DAPP_ADDRESS,
    BULLS_FARMING_DAPP_ADDRESS,
];

const REBIRTH_DAPPS = [
    DUCK_REBIRTH_DAPP_ADDRESS,
    TURTLE_REBIRTH_DAPP_ADDRESS,
    CANINE_REBIRTH_DAPP_ADDRESS,
    FELINE_REBIRTH_DAPP_ADDRESS,
    EAGLE_REBIRTH_DAPP_ADDRESS,
    BULL_REBIRTH_DAPP_ADDRESS,
];

const HOUSE_DAPPS = [DUCK_HOUSE_DAPP_ADDRESS, MEGA_DUCK_HOUSE_DAPP_ADDRESS, XSTBLE_DAPP_ADDRESS];
const WRONG_OWNERS = [
    DUCK_FARMING_DAPP_ADDRESS,
    ...FARMING_DAPPS,
    ...HOUSE_DAPPS,
    HUNT_DAPP_ADDRESS,
    MANTLE_DAPP_ADDRESS,
    RENT_DAPP_ADDRESS,
    AUCTION_DAPP_ADDRESS,
    ACCOUNT_BOOSTER_DAPP_ADDRESS,
    WEARABLES_DAPP_ADDRESS,
    '',
];
// House steps:
// FInd assetId -> assetId owner is the farmingDapp -> Checks all issuerDapps -> find the id in duckhouse dapp
// the id have the _duck_house sufix linked -> gets their value -> then the key with the previous value is the owner.

async function fetchNftDistributionData(nftId: string, nftName: string) {
    try {
        const distributionUrl = `${NODE_URL}/assets/${nftId}/distribution`;
        const animalOwnerData = await axios.get(distributionUrl);
        const owner = Object.keys(animalOwnerData.data)[0];
        if (owner) {
            if (owner === DUCK_FARMING_DAPP_ADDRESS) {
                if (nftName === 'ART-POTION') {
                    return 'BURNED';
                }

                const duckFarmingUrl = `${NODE_URL}/addresses/data/${DUCK_FARMING_DAPP_ADDRESS}?matches=.%2A(${nftId}_owner)$`;
                const response = await axios.get(duckFarmingUrl);
                const farmingOwner = response.data[0]?.value;
                for (const houseAddress of HOUSE_DAPPS) {
                    if (farmingOwner === houseAddress) {
                        const houseUrl = `${NODE_URL}/addresses/data/${houseAddress}?matches=.%2A(${nftId}_duck_house)$`;
                        const response = await axios.get(houseUrl);
                        const duckOnHouse = response.data[0]?.value;

                        await nftsRepository.lock({ assetId: nftId, dApp: houseAddress }); //lock house in house dapp
                        await nftsRepository.lock({ assetId: duckOnHouse, dApp: houseAddress }); // lock duck in house dapp

                        const houseOwnerUrl = `${NODE_URL}/addresses/data/${houseAddress}?matches=.%2A(${duckOnHouse}_owner)$`;
                        const responseHouseOwner = await axios.get(houseOwnerUrl);
                        const duckOnHouseOwner = responseHouseOwner.data[0]?.value;

                        return duckOnHouseOwner;
                    }
                }

                if (farmingOwner) {
                    await nftsRepository.lock({ assetId: nftId, dApp: DUCK_FARMING_DAPP_ADDRESS });
                    return farmingOwner;
                }
            }

            for (const address of FARMING_DAPPS) {
                if (owner === address) {
                    const url = `${NODE_URL}/addresses/data/${address}?matches=.%2A(${nftId}_owner)$`;
                    const response = await axios.get(url);
                    const farmingOwner = response.data[0];
                    if (farmingOwner) {
                        await nftsRepository.lock({ assetId: nftId, dApp: address }); //lock classes in staking dapps
                        return farmingOwner?.value;
                    }
                }
            }

            if (owner === RENT_DAPP_ADDRESS) {
                const url = `${NODE_URL}/addresses/data/${owner}?matches=.%2A(duck_${nftId}_owner)$`;
                const response = await axios.get(url);
                const rentOwner = response.data[0];
                if (rentOwner) {
                    await nftsRepository.lock({ assetId: nftId, dApp: RENT_DAPP_ADDRESS });

                    return rentOwner?.value;
                }
            }
            if (owner === AUCTION_DAPP_ADDRESS) {
                const url = `${NODE_URL}/addresses/data/${owner}?matches=.%2A(_lockedNFT)$`;
                const response = await axios.get(url);
                const auctionOwner = response.data.find((item) => item?.value === nftId);

                if (auctionOwner) {
                    await nftsRepository.lock({ assetId: nftId, dApp: AUCTION_DAPP_ADDRESS });

                    return auctionOwner.key.split('_')[1];
                }
            }
            if (owner === HUNT_DAPP_ADDRESS) {
                const url = `${NODE_URL}/addresses/data/${owner}?matches=.%2A(${nftId}_owner)$`;
                const response = await axios.get(url);
                const huntOwner = response.data[0];
                if (huntOwner) {
                    const unlockResponse = await axios.get(
                        `${NODE_URL}/addresses/data/${owner}?matches=.%2A(duck_${nftId}_unlockTime)$`,
                    );
                    const lockedTill = unlockResponse.data[0].value || null;
                    await nftsRepository.lock({ assetId: nftId, dApp: HUNT_DAPP_ADDRESS, lockedTill });

                    return huntOwner?.value;
                }
            }

            if (owner === MANTLE_DAPP_ADDRESS) {
                const url = `${NODE_URL}/addresses/data/${owner}?matches=.%2A(address_.*_duck_${nftId}_artefact_mantle_artefactId_.*_status).%2A`;
                const response = await axios.get(url);
                const gameOwner = response.data[0]; // just wars for now i think
                if (gameOwner) {
                    await nftsRepository.lock({ assetId: nftId, dApp: MANTLE_DAPP_ADDRESS });

                    return gameOwner.key.split('_')[1];
                }
            }
            for (const houseAddress of HOUSE_DAPPS) {
                if (owner === houseAddress) {
                    const houseOwnerUrl = `${NODE_URL}/addresses/data/${houseAddress}?matches=.%2A(${nftId}_owner)$`;
                    const responseHouseOwner = await axios.get(houseOwnerUrl);
                    const houseOwner = responseHouseOwner.data[0]?.value;
                    await nftsRepository.lock({ assetId: nftId, dApp: houseAddress }); //lock house in house dapp

                    return houseOwner;
                }
            }
            if (owner === ACCOUNT_BOOSTER_DAPP_ADDRESS) {
                const url = `${NODE_URL}/addresses/data/${owner}?matches=.%2A(_owner)$`;
                const response = await axios.get(url);
                const accountBoosterOwner = response.data.find((booster) => booster?.value === nftId);
                if (accountBoosterOwner) {
                    await nftsRepository.lock({ assetId: nftId, dApp: ACCOUNT_BOOSTER_DAPP_ADDRESS });

                    return accountBoosterOwner.key.split('_')[1];
                }
            }

            for (const REBIRTH_DAPP of REBIRTH_DAPPS) {
                if (owner === REBIRTH_DAPP) {
                    await nftsRepository.unlock({ assetId: nftId });
                    return 'BURNED';
                }
            }

            await nftsRepository.unlock({ assetId: nftId });
            return owner;
        }
    } catch (error) {
        console.error(`Error fetching nft distribution data for the NFT: ${nftId}`, error);
        return '';
    }
}

async function proccessOwner(nftWithoutOwner: { assetId: string; name: string }) {
    const nftId = nftWithoutOwner.assetId;
    const nftOwner = await fetchNftDistributionData(nftId, nftWithoutOwner.name);

    if (nftOwner) {
        try {
            nftsRepository.setOwner(nftId, nftOwner);
        } catch (err) {
            console.error(err);
        }
    }
}

const nftsDistributionProcessor = async (fetchAll = false, type = '', names = []) => {
    console.info('Starting sync distribution processor for all Nfts');
    if (fetchAll) {
        console.info('Full resync activated');
    }

    try {
        const [nftsWithoutOwner] = await Promise.all([
            nftsRepository.getNftsWithWrongOwner(fetchAll ? [] : WRONG_OWNERS, type, names),
        ]);
        const allNfts = [...nftsWithoutOwner.map(({ assetId, name }) => ({ assetId, name }))];

        console.info('Refetch amount:', allNfts.length);

        for (let i = 0; i < allNfts.length; i++) {
            try {
                await proccessOwner(allNfts[i]);
                if ((i + 1) % 100 === 0) {
                    console.info(`Processed ${i + 1} NFTs`);
                }
            } catch (err) {
                console.error(`Error on fetch Distribution for nft ${allNfts[i].assetId}`, err);
            }
        }
    } catch (err) {
        console.error('ERROR on fetch Distribution for nft', err);
    }
};

export default nftsDistributionProcessor;
