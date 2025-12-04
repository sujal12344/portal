import { getAddress } from '$shared/domain/constants';
import { ANIMAL_PREFIXES } from '$shared/enums';
import CommonAnimalsBreedingService from '$shared/services/animals-breeding/CommonAnimalsBreedingService';
import { AnimalBreedingDataMatch } from '$shared/types/animals';

import { DUXPLORER_URL } from '$/constants';

import assetsService from '../assets';
import helperService from '../helper';
import transactionService from '../transaction';

const BULLS_INCUBATOR_DAPP = getAddress('BULLS_INCUBATOR_DAPP');
const BULLS_BREEDER_DAPP = getAddress('BULLS_BREEDER_DAPP');

class FrontendBullsBreedingService extends CommonAnimalsBreedingService {
    DAPP_ADDRESS = BULLS_BREEDER_DAPP;

    INCUBATOR_DAPP_ADDRESS = BULLS_INCUBATOR_DAPP;

    ANIMAL_PREFIXES = ANIMAL_PREFIXES.BULL;

    DUXPLORER_URL = DUXPLORER_URL;

    helperService = helperService;

    transactionService = transactionService;

    assetsService = assetsService;

    protected ANIMAL_BREEDING_DATA_MATCH = AnimalBreedingDataMatch.BULL;
}

export default FrontendBullsBreedingService;
