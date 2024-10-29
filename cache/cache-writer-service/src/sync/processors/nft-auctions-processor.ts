import { configService } from '../../../../cache-common/ConfigService';

import { getNumberValue } from '../../domain/converters';
import { findDataEntryByKey } from '../../domain/filters';
import { getInvocation } from '../../domain/updates';
import auctionsRepository from '../../repositories/auctions';
import DucksAchievementsProcessor from '../../services/achievements/DucksAchievementsProcessor';
import { log } from '../../services/logger';
import type { ParsedTransaction } from '../../types';

const EGG_ASSET_ID = configService.getValue('EGG_ASSET_ID');
const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');

const achievementsProcessor = DucksAchievementsProcessor.getInstance();

const processNftAuctions = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        if (!transaction.invokeMethod) {
            continue;
        }

        const ifInvokedBy = getInvocation(transaction.invokeMethod);

        try {
            await ifInvokedBy(AUCTION_DAPP_ADDRESS)
                .methods('initAuction')
                .then(async ({ args, payments }) => {
                    const { dataEntries } = transaction.stateUpdates;
                    const [{ assetId }] = payments;
                    const [startPrice, instantPrice, description, eggSell] = args as [
                        number,
                        number,
                        string,
                        'true' | 'false',
                    ];
                    const currency = eggSell === 'true' ? EGG_ASSET_ID : 'WAVES';
                    const { value: auctionId } = findDataEntryByKey(`auction_${assetId}_last`, dataEntries);
                    const startedAtEntry = findDataEntryByKey(`auction_${auctionId}_startedAt`, dataEntries);

                    await auctionsRepository.createAuction({
                        auctionId,
                        assetId,
                        startPrice,
                        instantPrice,
                        description,
                        currency,
                        startedAt: getNumberValue(startedAtEntry),
                        status: 'open',
                    });
                    achievementsProcessor.processNftAuctionInit(auctionId, assetId, currency);
                });

            await ifInvokedBy(AUCTION_DAPP_ADDRESS)
                .methods('cancelAuction')
                .then(async ({ args }) => {
                    const [auctionId] = args as [string];

                    await auctionsRepository.cancelAuction(auctionId);
                });

            await ifInvokedBy(AUCTION_DAPP_ADDRESS)
                .methods('instantBuy')
                .then(async ({ args }) => {
                    const [auctionId] = args as [string];

                    await auctionsRepository.instantBuy(auctionId);
                    await achievementsProcessor.processNftSell(auctionId, transaction.stateUpdates);
                });

            await ifInvokedBy(AUCTION_DAPP_ADDRESS)
                .methods('placeBid')
                .then(async ({ args }) => {
                    const { id: bidId, stateUpdates } = transaction;
                    const [auctionId] = args as [string];

                    const amountEntry = findDataEntryByKey(
                        `auction_${auctionId}_bid_${bidId}_amount`,
                        stateUpdates.dataEntries,
                    );
                    const { value: author } = findDataEntryByKey(
                        `auction_${auctionId}_bid_${bidId}_author`,
                        stateUpdates.dataEntries,
                    );

                    await auctionsRepository.placeAuctionBid({
                        bidId,
                        auctionId,
                        status: 'open',
                        author,
                        amount: getNumberValue(amountEntry),
                    });
                });

            await ifInvokedBy(AUCTION_DAPP_ADDRESS)
                .methods('acceptBid')
                .then(async ({ args }) => {
                    const [auctionId, bidId] = args as [string, string];

                    await auctionsRepository.acceptAuctionBid(auctionId, bidId);
                    await achievementsProcessor.processNftSell(auctionId, transaction.stateUpdates);
                });

            await ifInvokedBy(AUCTION_DAPP_ADDRESS)
                .methods('cancelBid', 'cancelOutdatedBid')
                .then(async ({ args }) => {
                    const [, bidId] = args as [string, string];

                    await auctionsRepository.cancelAuctionBid(bidId);
                });
        } catch (e) {
            log('–––––––––––––––––––--–––[ERROR IN NFT AUCTIONS PROCESSOR]–––––-–––––––––––––––––');
            log(e);
            log('transaction: ', transaction.id);
            log('––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––');
            throw e;
        }
    }
};

export default processNftAuctions;
