import type { RecordByEnv } from '../types';

export type EthereumVars = {
    DUCKS_ADDRESS: string;
    UNIT0_CHAIN_ID: string;
};

const ETHEREUM_VARS: RecordByEnv<EthereumVars> = {
    DEVELOPMENT: {
        DUCKS_ADDRESS: '0x4970841E0B1e20918E3717A764d3d6272088bCB8',
        UNIT0_CHAIN_ID: '0x15af1',
    },
    PRODUCTION: {
        DUCKS_ADDRESS: '0x7740a504FCFFF8eFfddaa85B820d7FC0b6559493',
        UNIT0_CHAIN_ID: '0x15aeb',
    },
    TEST: {
        DUCKS_ADDRESS: '0x4970841E0B1e20918E3717A764d3d6272088bCB8',
        UNIT0_CHAIN_ID: '0x15af1',
    },
} as const;

export default ETHEREUM_VARS;
