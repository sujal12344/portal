import axios from 'axios';
import { configService } from '../../../../cache-common/ConfigService';
import bullsRepository from '../../repositories/bulls';
import caninesRepository from '../../repositories/canine';
import ducksRepository from '../../repositories/ducks';
import eaglesRepository from '../../repositories/eagles';
import felinesRepository from '../../repositories/feline';
import turtlesRepository from '../../repositories/turtles';
// import mutantsRepository from '../../repositories/mutants';
import nftsRepository from '../../repositories/nfts';
import ClassesRepository from '../../types/classes-repositories';

type ChainProps = {
    key: string;
    type: 'string';
    value: string;
};

const NODE_URL = configService.getValue('NODE_URL');
const DUCK_INCUBATOR_DAPP_ADDRESS = configService.getValue('DUCK_INCUBATOR_DAPP_ADDRESS');
const TURTLE_INCUBATOR_DAPP_ADDRESS = configService.getValue('TURTLES_INCUBATOR_DAPP_ADDRESS');
const CANINE_INCUBATOR_DAPP_ADDRESS = configService.getValue('CANINES_INCUBATOR_DAPP_ADDRESS');
const FELINE_INCUBATOR_DAPP_ADDRESS = configService.getValue('FELINES_INCUBATOR_DAPP_ADDRESS');
const EAGLES_INCUBATOR_DAPP_ADDRESS = configService.getValue('EAGLES_INCUBATOR_DAPP_ADDRESS');
const BULLS_INCUBATOR_DAPP_ADDRESS = configService.getValue('BULLS_INCUBATOR_DAPP_ADDRESS');
// const MUTANT_INCUBATOR_DAPP_ADDRESS = configService.getValue('MUTANT_INCUBATOR_DAPP_ADDRESS');
const DUCK_BREEDER_DAPP_ADDRESS = configService.getValue('DUCK_BREEDER_DAPP_ADDRESS');
const TURTLE_BREEDER_DAPP_ADDRESS = configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS');
const CANINE_BREEDER_DAPP_ADDRESS = configService.getValue('CANINES_BREEDER_DAPP_ADDRESS');
const FELINE_BREEDER_DAPP_ADDRESS = configService.getValue('FELINES_BREEDER_DAPP_ADDRESS');
const EAGLES_BREEDER_DAPP_ADDRESS = configService.getValue('EAGLES_BREEDER_DAPP_ADDRESS');
const BULLS_BREEDER_DAPP_ADDRESS = configService.getValue('BULLS_BREEDER_DAPP_ADDRESS');
// const MUTANT_BREEDER_DAPP_ADDRESS = configService.getValue('MUTANT_BREEDER_DAPP_ADDRESS');

async function fetchReplacedAssetsData(dapp: string): Promise<ChainProps[]> {
    try {
        const url = `${NODE_URL}/addresses/data/${dapp}?matches=.%2A(_replacedWith).%2A`;
        const response = await axios.get(url);
        return response.data;
    } catch (error) {
        console.error(`Error fetching data from _replacedWith`, error);
        throw error;
    }
}

async function replaceStolen(dapps: string[], repository: ClassesRepository) {
    for (const dapp of dapps) {
        const chainData = await fetchReplacedAssetsData(dapp);

        for (const data of chainData) {
            const blacklistedId = data.key.split('_')[0];
            const replacedId = data.value;

            repository.replaceAssetId(blacklistedId, replacedId);

            nftsRepository.setBlacklisted(blacklistedId, replacedId);
            nftsRepository.replaceAssetId(blacklistedId, replacedId);
        }
    }
}

async function replaceStolenProcessor() {
    if (process.env.NODE_ENV === 'production')
        try {
            console.log('Starting the search for stolen nfts');
            await Promise.all([
                replaceStolen([DUCK_INCUBATOR_DAPP_ADDRESS, DUCK_BREEDER_DAPP_ADDRESS], ducksRepository),
                replaceStolen([TURTLE_INCUBATOR_DAPP_ADDRESS, TURTLE_BREEDER_DAPP_ADDRESS], turtlesRepository),
                replaceStolen([CANINE_BREEDER_DAPP_ADDRESS, CANINE_INCUBATOR_DAPP_ADDRESS], caninesRepository),
                replaceStolen([FELINE_INCUBATOR_DAPP_ADDRESS, FELINE_BREEDER_DAPP_ADDRESS], felinesRepository),
                replaceStolen([EAGLES_INCUBATOR_DAPP_ADDRESS, EAGLES_BREEDER_DAPP_ADDRESS], eaglesRepository),
                replaceStolen([BULLS_INCUBATOR_DAPP_ADDRESS, BULLS_BREEDER_DAPP_ADDRESS], bullsRepository),
                // replaceStolen([MUTANT_INCUBATOR_DAPP_ADDRESS, MUTANT_BREEDER_DAPP_ADDRESS], mutantsRepository),
            ]);
        } catch (error) {
            console.error('Error updating assetId:', error);
        }
}

export default replaceStolenProcessor;
