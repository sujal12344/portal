import { configService } from '../../../../cache-common/ConfigService';

import { checkScriptInvocation } from '../../domain/updates';
import ducksRepository from '../../repositories/ducks';
import { removeNft } from '../../services/nft-services';
import type { ParsedTransaction } from '../../types';

const FARMING_DAPP_ADDRESS = configService.getValue('DUCK_FARMING_DAPP_ADDRESS');

const processNftsUpdate = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        const { invokeMethod } = transaction;

        if (!invokeMethod) {
            continue;
        }

        const hasInvocationOf = checkScriptInvocation(invokeMethod);

        if (hasInvocationOf(FARMING_DAPP_ADDRESS).methods('redeemItem')) {
            if (typeof invokeMethod.args[1] === 'string') {
                await ducksRepository.resetBasePower(invokeMethod.args[1]);
                await removeNft(invokeMethod.payments[1].assetId);
            }
        }
    }
};

export default processNftsUpdate;
