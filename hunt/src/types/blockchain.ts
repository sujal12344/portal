export interface BlockHeader {
    'version': number;
    'timestamp': number;
    'reference': string;
    'nxt-consensus': {
        'base-target': number;
        'generation-signature': string;
    };
    'transactionsRoot': string;
    'id': string;
    'desiredReward': number;
    'generator': string;
    'generatorPublicKey': string;
    'signature': string;
    'blocksize': number;
    'transactionCount': number;
    'height': number;
    'totalFee': number;
    'reward': number;
    'VRF': string;
}
