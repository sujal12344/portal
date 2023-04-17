import type { PromiEvent, TransactionReceipt } from 'web3-core';

import { getEthVariable } from '$shared/domain/constants';

import web3 from './web3';
import openseaBridgeAbi from './abi/opensea-bridge-abi';

interface Preparation {
    approve: () => Promise<void>;
    send: () => PromiEvent<TransactionReceipt>;
}

const DUCKS_ADDRESS = getEthVariable('DUCKS_ADDRESS');

const openseaBridgeContract = new web3.eth.Contract(openseaBridgeAbi, DUCKS_ADDRESS);

export const prepareUnlock = async (tokenId: number, userAddress: addressId): Promise<Preparation> => {
    const [userEthAddress] = await web3.eth.requestAccounts();

    return {
        approve: () =>
            openseaBridgeContract.methods.approve(userEthAddress, tokenId).send({
                from: userEthAddress,
            }),
        send: () =>
            openseaBridgeContract.methods.sendToWaves(tokenId, userAddress).send({
                from: userEthAddress,
            }),
    };
};

export default openseaBridgeContract;
