import type { IDuckDetails } from '../types';
import { DucklingAdjectives, DucklingsDescription, FREE_DUCKLING_ID } from '../constants';
import { capitalize } from '../utils';
import { getAddress } from './constants';

const BREEDER_DAPP_ADDRESS = getAddress('BREEDER_DAPP');
const INCUBATOR_DAPP_ADDRESS = getAddress('INCUBATOR_DAPP');

export const isGenesis = (duck: { name: string } & Partial<IDuckDetails>): boolean => duck.name[14] === 'G';
export const isObstinate = (duck: { name: string } & Partial<IDuckDetails>): boolean => duck.name[14] === 'O';
export const isJackpot = (duck: { name: string } & Partial<IDuckDetails>): boolean => duck.name[14] === 'J';
export const hasXmasHat = (duck: { name: string } & Partial<IDuckDetails>): boolean => duck.name[5] === 'T';
export const hasPompadour = (duck: { name: string } & Partial<IDuckDetails>): boolean => duck.name[5] === 'S';
export const isSterile = (duck: Partial<IDuckDetails>): boolean => !duck.canBreed;
export const isBreedable = (duck: Partial<IDuckDetails>): boolean => !!duck.canBreed;
export const isFakeDuck = ({ issuer }: { issuer: string }) =>
    issuer !== INCUBATOR_DAPP_ADDRESS && issuer !== BREEDER_DAPP_ADDRESS;

const getDucklingNameParts = (ducklingId: string) => {
    const indexes = [16, 10, 1, 9, 9, 7];
    const indexes2 = [10, 4, 2, 0, 2, 1];

    const adjNumber = indexes.reduce((acc, index) => acc + ducklingId.charCodeAt(index), 0);

    const nameNumber = indexes2.reduce((acc, index) => acc + ducklingId.charCodeAt(index), 0);

    const adj = DucklingAdjectives[adjNumber % DucklingAdjectives.length];
    const DuckNames = Object.keys(DucklingsDescription);
    const name = DuckNames[nameNumber % DuckNames.length];
    return { adj, name };
};

export const generateDucklingName = (ducklingId: string) => {
    // eslint-disable-next-line prefer-const
    let { adj, name } = getDucklingNameParts(ducklingId);
    // kardan can only be mean
    if (name === 'kardan') {
        adj = 'mean';
    }

    return `${capitalize(adj)} ${capitalize(name)}`;
};

export const getDucklingDescription = (ducklingId: string) => {
    const { name } = getDucklingNameParts(ducklingId);

    return DucklingsDescription[name];
};
