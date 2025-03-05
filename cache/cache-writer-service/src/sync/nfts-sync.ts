import { BlockchainUpdates, type BlockchainUpdated } from 'waves-grpc-services-client';

import { configService } from '../../../cache-common/ConfigService';
import { convertTransactions } from '../domain/converters';
import { nftsBlockchainCursor } from '../services/locator';
import sentryLoggerService, { withDate } from '../services/logger';
import processBoosters from './processors/boosters-processor';
import processBreeding from './processors/breeding-processor';
import processHatches from './processors/hatches-processor';
import processNftAuctions from './processors/nft-auctions-processor';
import processNftConnections from './processors/nft-connections-processor';
import processNftLocks from './processors/nft-locking-processor';
import processNfts from './processors/nft-processor';
import processNftTransfers from './processors/nft-transfer-processor';
import processNftsUpdate from './processors/nft-update-processor';
import processCraftNft from './processors/crafting-items-processors';
import processRebirths from './processors/rebirths-processor';
import processRental from './processors/rental-processor';
import processShakeIt from './processors/shakeIt-processor';
import processItemsFpBoost from './processors/processItemFpBoost';
import processTransactionData from './processors/transaction-data-processor';
import processNftsClaim from './processors/nft-claim-processor';

const processUpdate = async (value: BlockchainUpdated): Promise<void> => {
    if (value.update === 'append') {
        try {
            const { transactions } = convertTransactions(value);

            await processNfts(transactions);
            await Promise.all([
                processNftLocks(transactions),
                processNftAuctions(transactions),
                processNftTransfers(transactions),
                processNftConnections(transactions),
                processTransactionData(transactions),
                processRental(transactions),
                processBreeding(transactions),
                processHatches(transactions),
                processRebirths(transactions),
                processShakeIt(transactions),
                processBoosters(transactions),
                processNftsUpdate(transactions),
                processCraftNft(transactions),
                processItemsFpBoost(transactions),
                processNftsClaim(transactions),
            ]);
            await nftsBlockchainCursor.setHeight(value.height);
            console.log('nft height process update', value.height);
        } catch (error) {
            console.log('Error on nft sync: ', value.height, error);
            sentryLoggerService.captureException(error, {
                extra: { message: `Error on transaction sync: ${value.height}` },
            });
        }
    }
};

const buBuilder = BlockchainUpdates.builder()
    .label('NFT')
    .buAddress(configService.getValue('GRPC_URL'))
    .logLevel('error')
    .logFormat(withDate)
    .onData(processUpdate);

export const startNftsSync = ({ from }: { from: number }) => {
    return buBuilder.from(from).build().start();
};
