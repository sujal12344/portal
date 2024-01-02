import { configService } from '../../../../cache-common/ConfigService';

import type { ParsedTransaction } from '../../types';
import { getInvocation } from '../../domain/updates';
import { saveBoosters } from '../../services/boosters';
import { ALL_BOOSTERS, BoosterType } from '../../../../cache-common/types';
import { getChangedAsset } from '../../domain/nfts';

const LOOT_BOXES_DAPP_ADDRESS = configService.getValue('LOOT_BOXES_DAPP_ADDRESS');

const ISSUE_ARTEFACT_METHOD_NAME = 'issueArtefact';
const ISSUE_ARTEFACT_INDEX_METHOD_NAME = 'issueArtefactIndex';
const DIRECT_BUY_METHOD = 'directBuyItem';
const BATCH_METHOD = 'directBuyItemMultiple';
const SHAKE_IT_BABY_METHOD = 'finishShakeItBaby';

const processBoosters = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        const ifInvokedBy = getInvocation(transaction.invokeMethod);

        const issueBoosterTransaction = ifInvokedBy(LOOT_BOXES_DAPP_ADDRESS)
            .methods(ISSUE_ARTEFACT_METHOD_NAME, DIRECT_BUY_METHOD, ISSUE_ARTEFACT_INDEX_METHOD_NAME)
            .get();

        if (issueBoosterTransaction) {
            const { id: transactionId, height: issueHeight, timestamp, stateUpdates, sender } = transaction;

            const { assetId } = getChangedAsset(stateUpdates.assets[0]);
            const [name, owner] = issueBoosterTransaction.args;

            if (ALL_BOOSTERS.includes(name as BoosterType)) {
                await saveBoosters({
                    name: name as BoosterType,
                    assetId,
                    createdAt: timestamp,
                    issueHeight,
                    owner: owner ? (owner as string) : (sender as string),
                    originTransactionId: transactionId,
                });
            }
        }

        const batchIssueBoosterTransaction = ifInvokedBy(LOOT_BOXES_DAPP_ADDRESS)
            .methods(BATCH_METHOD, SHAKE_IT_BABY_METHOD)
            .get();

        if (batchIssueBoosterTransaction) {
            const { id: transactionId, height: issueHeight, timestamp, stateUpdates, sender } = transaction;
            console.log('Batch tx found', transactionId);
            for (const update of stateUpdates.assets) {
                console.log('Update found', update);
                const { assetId, name: asssetName } = getChangedAsset(update);
                const [owner] = batchIssueBoosterTransaction.args;
                const boosterName = asssetName as BoosterType;

                if (ALL_BOOSTERS.includes(boosterName)) {
                    console.log(
                        'Saving booster with id',
                        assetId,
                        boosterName,
                        timestamp,
                        issueHeight,
                        owner,
                        transactionId,
                    );
                    await saveBoosters({
                        name: boosterName,
                        assetId,
                        createdAt: timestamp,
                        issueHeight,
                        owner: owner ? (owner as string) : (sender as string),
                        originTransactionId: transactionId,
                    }).catch((e) => console.log('Saving booster ', assetId, e));
                }
            }
        }
    }
};

export default processBoosters;
