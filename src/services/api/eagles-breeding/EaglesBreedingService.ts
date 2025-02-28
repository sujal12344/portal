/* eslint-disable @typescript-eslint/no-explicit-any */
import { getAddress } from '$shared/domain/constants';
import { ANIMAL_PREFIXES } from '$shared/enums';
import CommonAnimalsBreedingService from '$shared/services/animals-breeding/CommonAnimalsBreedingService';
import { AnimalBreedingDataMatch } from '$shared/types/animals';

import { DUXPLORER_URL } from '$/constants';

import assetsService from '../assets';
import helperService from '../helper';
import transactionService from '../transaction';

const EAGLES_INCUBATOR_DAPP = getAddress('EAGLES_INCUBATOR_DAPP');
const EAGLES_BREEDER_DAPP = getAddress('EAGLES_BREEDER_DAPP');

class FrontendEaglesBreedingService extends CommonAnimalsBreedingService {
    DAPP_ADDRESS = EAGLES_BREEDER_DAPP;

    INCUBATOR_DAPP_ADDRESS = EAGLES_INCUBATOR_DAPP;

    ANIMAL_PREFIXES = ANIMAL_PREFIXES.EAGL;

    DUXPLORER_URL = DUXPLORER_URL;

    helperService = helperService;

    transactionService = transactionService;

    assetsService = assetsService;

    protected ANIMAL_BREEDING_DATA_MATCH = AnimalBreedingDataMatch.EAGLE;
}

export default FrontendEaglesBreedingService;
