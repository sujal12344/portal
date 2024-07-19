import { getAddress } from './constants';

const CANINES_BREEDER_DAPP = getAddress('CANINES_BREEDER_DAPP');
const CANINES_INCUBATOR_DAPP = getAddress('CANINES_INCUBATOR_DAPP');
const FELINES_INCUBATOR_DAPP = getAddress('FELINES_INCUBATOR_DAPP');
const FELINES_FARMING_DAPP = getAddress('FELINES_FARMING_DAPP');
const BREEDER_DAPP_ADDRESS = getAddress('BREEDER_DAPP');
const INCUBATOR_DAPP_ADDRESS = getAddress('INCUBATOR_DAPP');

const arrayDapp = [
    CANINES_BREEDER_DAPP,
    CANINES_INCUBATOR_DAPP,
    FELINES_FARMING_DAPP,
    FELINES_INCUBATOR_DAPP,
    BREEDER_DAPP_ADDRESS,
    INCUBATOR_DAPP_ADDRESS,
];

export const isFakeAnimal = ({ issuer }: { issuer: string }) => arrayDapp.every((item) => item !== issuer);
