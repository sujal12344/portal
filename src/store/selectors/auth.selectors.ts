import { StateInterface } from '../interface';

export const authSelector = ({ auth }: StateInterface): StateInterface['auth'] => auth;
export const authAddressSelector = ({ auth: { address } }: StateInterface): string => address;
export const authTypeSelector = ({ auth: { type } }: StateInterface): string => type;
export const authPublicKeySelector = ({ auth: { publicKey } }: StateInterface): string => publicKey;
