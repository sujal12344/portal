import { getUrlToSVGWithTimeStamp } from '$shared/utils';
import { getAddress } from './constants';

const BABY_DUCKS_DAPP_ADDRESS = getAddress('BABY_DUCKS_DAPP');
const BREEDING_BABY_DUCKS_DAPP_ADDRESS = getAddress('BREEDING_BABY_DUCKS_DAPP');

const DAPPS = [BABY_DUCKS_DAPP_ADDRESS, BREEDING_BABY_DUCKS_DAPP_ADDRESS];

export const isDuckling = <T extends { issuer: string; name: string }>({ name, issuer }: T) =>
    DAPPS.includes(issuer) && name.startsWith('BABY-');

export const isGenesisDuckling = ({ issuer }: { issuer: addressId }) => issuer === BABY_DUCKS_DAPP_ADDRESS;
export const isBredDuckling = ({ issuer }: { issuer: addressId }) => issuer === BREEDING_BABY_DUCKS_DAPP_ADDRESS;

export const getDucklingPicture = (growthLevel: number): string => {
    let fileIndex = Math.trunc(growthLevel / 25);
    fileIndex = fileIndex < 4 ? fileIndex : 3;
    const nameLink = `duckling-${fileIndex}`;
    return `/ducks/ducklings/${getUrlToSVGWithTimeStamp(nameLink)}`;
};
