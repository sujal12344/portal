import axios from 'axios';
import { configService } from '../../../../../cache-common/ConfigService';
import caninesRepository from '../../../repositories/canine';
import ducksRepository from '../../../repositories/ducks';
import felinesRepository from '../../../repositories/feline';
import turtlesRepository from '../../../repositories/turtles';
import eaglesRepository from '../../../repositories/eagles';

const NODE_URL = configService.getValue('NODE_URL');
const DUCK_REBIRTH_DAPP_ADDRESS = configService.getValue('DUCK_REBIRTH_DAPP_ADDRESS');
const TURTLE_REBIRTH_DAPP_ADDRESS = configService.getValue('TURTLE_REBIRTH_DAPP_ADDRESS');
const CANINE_REBIRTH_DAPP_ADDRESS = configService.getValue('CANINE_REBIRTH_DAPP_ADDRESS');
const FELINE_REBIRTH_DAPP_ADDRESS = configService.getValue('FELINE_REBIRTH_DAPP_ADDRESS');
const EAGLE_REBIRTH_DAPP_ADDRESS = configService.getValue('EAGLE_REBIRTH_DAPP_ADDRESS');

const fetchData = async (nftId: string) => {
    const distributionUrl = `${NODE_URL}/assets/${nftId}/distribution`;
    const response = await axios.get(distributionUrl);

    return Object.keys(response.data)[0];
};

const validateRebirth = async (nftId: string, rebirthDappAddress: string, repository) => {
    const nftOwner = await fetchData(nftId);

    if (nftOwner === rebirthDappAddress) {
        repository.updateExcluded(nftId);
    }
};

const excludedProcessor = async () => {
    console.log('=== Starting Animals excluded prop processor ===');
    try {
        const [ducks, turtles, canines, felines, eagles] = await Promise.all([
            ducksRepository.getAllDuckProps({ excluded: false }),
            turtlesRepository.getAllTurtlesProps({ excluded: false }),
            caninesRepository.getAllCaninesProps({ excluded: false }),
            felinesRepository.getAllFelinesProps({ excluded: false }),
            eaglesRepository.getAllEaglesProps({ excluded: false }),
        ]);

        await Promise.all([
            ducks.map((duck) => validateRebirth(duck.assetId, DUCK_REBIRTH_DAPP_ADDRESS, ducksRepository)),
            turtles.map((turtle) => validateRebirth(turtle.assetId, TURTLE_REBIRTH_DAPP_ADDRESS, turtlesRepository)),
            canines.map((canine) => validateRebirth(canine.assetId, CANINE_REBIRTH_DAPP_ADDRESS, caninesRepository)),
            felines.map((feline) => validateRebirth(feline.assetId, FELINE_REBIRTH_DAPP_ADDRESS, felinesRepository)),
            eagles.map((eagle) => validateRebirth(eagle.assetId, EAGLE_REBIRTH_DAPP_ADDRESS, eaglesRepository)),
        ]).then(() => {
            console.log('=== All animals excluded prop are fixed ===');
        });
    } catch (err) {
        console.error('Error on update excluded props for animals', err);
    }
};

export default excludedProcessor;
