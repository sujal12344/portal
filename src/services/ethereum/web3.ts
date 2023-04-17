import Web3 from 'web3';

import { isDevEnv } from '$shared/utils';

const websocketConnectionString = isDevEnv()
    ? 'wss://rinkeby.infura.io/ws/v3/a584e11859644993bb194e8361b0d595'
    : 'wss://mainnet.infura.io/ws/v3/a584e11859644993bb194e8361b0d595';

const web3 = new Web3(Web3.givenProvider ?? websocketConnectionString);

export default web3;
