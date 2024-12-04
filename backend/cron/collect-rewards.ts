import axios from 'axios';

import { log } from '$shared/services/log';

import { FarmRewardModel, getCollectiveFarmsObject } from '../models/mongo/farm';

interface IRewardTransfer {
    collectiveFarm: string;
    address: string;
    amount: number;
    timestamp: number;
    type: string;
    txId: string;
    ts?: any;
}

const getInvokeCalls = async (dApp: string): Promise<any[]> => {
    let allTransactions: any[] = [];
    let response: any;
    let after: null | string = null;
    let step = 0;
    do {
        console.log(`[${dApp}][INVOKE] Starting step: ${step}`);
        let url = `https://api.wavesplatform.com/v0/transactions/invoke-script?sender=3P6DvvYD1qP3fPPXXzHhqifUJQL7sTRXjjW&dapp=${dApp}&function=distributeRewards&sort=desc&limit=100`;
        if (after) {
            url += `&after=${after}`;
        }
        response = (await axios.get(url)).data;
        if (response.isLastPage === false) {
            after = response.lastCursor;
        }
        allTransactions = allTransactions.concat(response.data);
        console.log(`[${dApp}][INVOKE] Fetched step ${step++}, isLastPage = ${response.isLastPage}`);
    } while (response.isLastPage === false);

    const usersMap = {};
    const rewardsWithTimestamp: IRewardTransfer[] = [];
    allTransactions.forEach((transaction) => {
        const args = transaction.data.call.args[0].value.split(';');
        args.forEach((oneReward) => {
            const [address, oldEggLets] = oneReward.split('=');
            const amountNow = oldEggLets * 1e6;
            usersMap[address] = usersMap.hasOwnProperty(address) ? usersMap[address] + amountNow : amountNow;

            rewardsWithTimestamp.push({
                address,
                collectiveFarm: dApp,
                amount: Math.round(amountNow),
                type: 'invoke',
                txId: transaction.id,
                timestamp: new Date(transaction.data.timestamp).getTime(),
                ts: transaction.data.timestamp,
            });
        });
    });
    return [usersMap, rewardsWithTimestamp];
};

const getMassTxTransactions = async (dApp: string): Promise<any[]> => {
    let allTransactions: any[] = [];
    let response: any;
    let after: null | string = null;
    let step = 0;
    do {
        console.log(`[${dApp}][MASS] Making Starting step: ${step}`);
        let url = `https://api.wavesplatform.com/v0/transactions/mass-transfer?sender=${dApp}&sort=desc&limit=100`;
        if (after) {
            url += `&after=${after}`;
        }

        response = (await axios.get(url)).data; // TODO: Fix await in loop
        if (response.isLastPage === false) {
            after = response.lastCursor;
        }
        allTransactions = allTransactions.concat(response.data);
        console.log(`[${dApp}][MASS] Fetched step ${step++}, isLastPage = ${response.isLastPage}`);
    } while (response.isLastPage === false);

    const usersMap = {};
    const rewardsWithTimestamp: IRewardTransfer[] = [];

    allTransactions.forEach((transaction) => {
        transaction.data.transfers.forEach((transfer: { amount: number; recipient: any }) => {
            const amountNow = transfer.amount * 1e8;
            usersMap[transfer.recipient] = usersMap.hasOwnProperty(transfer.recipient)
                ? usersMap[transfer.recipient] + amountNow
                : amountNow;
            rewardsWithTimestamp.push({
                address: transfer.recipient,
                collectiveFarm: dApp,
                amount: Math.round(amountNow),
                txId: transaction.id,
                type: 'mass',
                timestamp: new Date(transaction.data.timestamp).getTime(),
                ts: transaction.data.timestamp,
            });
        });
    });

    return [usersMap, rewardsWithTimestamp];
};

const collectRewards = async (): Promise<any> => {
    try {
        const collectedData = {};
        await FarmRewardModel.deleteMany({});
        const FARMS_DETAILS = await getCollectiveFarmsObject();
        for (const farmAddress of Object.keys(FARMS_DETAILS)) {
            log(`(CFR) [${farmAddress}] STARTING PROCESSING ${FARMS_DETAILS[farmAddress].title}`);
            const [invokeScriptsMap, rewards1] = await getInvokeCalls(farmAddress);
            const [massTransferTxMap, rewards2] = await getMassTxTransactions(farmAddress);
            const allRewards = rewards1.concat(rewards2);
            await FarmRewardModel.insertMany(allRewards);
            Object.keys(massTransferTxMap).forEach((address) => {
                invokeScriptsMap[address] = invokeScriptsMap.hasOwnProperty(address)
                    ? invokeScriptsMap[address] + massTransferTxMap[address]
                    : massTransferTxMap[address];
                invokeScriptsMap[address] = Math.round(invokeScriptsMap[address]);
            });
            collectedData[farmAddress] = {
                totalRewards: invokeScriptsMap,
                transfers: allRewards,
            };
        }
        log('(CFR) FINISHED');
        return collectedData;
    } catch (e) {
        log('(CFR) [ERROR]', e.message, e);
    }
};

export default collectRewards;

// const readData = async () => {
// const result =
// console.log(result);
// }
// readData()
