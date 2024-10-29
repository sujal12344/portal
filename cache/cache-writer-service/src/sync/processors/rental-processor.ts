import { configService } from '../../../../cache-common/ConfigService';

import { REGEXP } from '../../constants';
import { findDataEntryByMatch } from '../../domain/filters';
import { getInvocation } from '../../domain/updates';
import { lockNft, unlockNft } from '../../services/nft-services';
import { lockForRental, unlockFromRent } from '../../services/rental';
import sendDuckBack from '../../services/rental/sendDuckBack';
import setDuckStatusAsRent from '../../services/rental/setDuckStatusAsRent';
import type { ParsedTransaction } from '../../types';

const RENT_DAPP_ADDRESS = configService.getValue('RENT_DAPP_ADDRESS');
const NEW_HUNT_DAPP_ADDRESS = configService.getValue('NEW_HUNT_DAPP_ADDRESS');

const RENT_DUCK_METHOD_NAME = 'rentDuckFromUser';
const CLAIM_DUCK_METHOD_NAME = 'claimDuckBack';
const PUT_FOR_RENT_METHOD_NAME = 'putForRent';
const BUY_GLASSES_AND_PUT_FOR_RENT_METHOD_NAME = 'buyGlassesAndPutForRent';
const SEND_DUCK_BACK_METHOD_NAME = 'sendDuckBack';
const SEND_DUCK_BACK_METHOD_ADMIN_NAME = 'sendDuckBackOther';

const processRental = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        const ifInvokedBy = getInvocation(transaction.invokeMethod);
        const putForRentTransaction = ifInvokedBy(RENT_DAPP_ADDRESS)
            .methods(PUT_FOR_RENT_METHOD_NAME, BUY_GLASSES_AND_PUT_FOR_RENT_METHOD_NAME)
            .get();

        if (putForRentTransaction) {
            const { payments, args } = putForRentTransaction;

            await lockForRental({
                duckId: payments[0].assetId,
                owner: transaction.sender,
                issueHeight: transaction.height,
                putForRentTxId: transaction.id,
                lockedAt: transaction.timestamp,
                lockDuration: args[0].valueOf() as number,
                rewardRatio: args[1].valueOf() as number,
            });
            await lockNft({ intoDApp: RENT_DAPP_ADDRESS, assetId: payments[0].assetId });
        }

        const rentDuckTransaction = ifInvokedBy(RENT_DAPP_ADDRESS).methods(RENT_DUCK_METHOD_NAME).get();
        if (rentDuckTransaction) {
            const { stateUpdates } = transaction;
            const { args } = rentDuckTransaction;

            const rentedByEntry = findDataEntryByMatch(REGEXP.RENTAL.RENTED_BY, stateUpdates.dataEntries);
            const startTsEntry = findDataEntryByMatch(REGEXP.RENTAL.STARTED_AT, stateUpdates.dataEntries);
            const depositEntry = findDataEntryByMatch(REGEXP.RENTAL.DEPOSIT, stateUpdates.dataEntries);

            if (rentedByEntry && startTsEntry) {
                const { value: rentedByValue } = rentedByEntry;
                const { value: rentedAtValue } = startTsEntry;
                const { value: depositValue } = depositEntry;

                const duckId = args[0].toString();
                const rentedBy = rentedByValue;
                const rentedAt = new Date(Number(rentedAtValue));
                const deposit = Number(depositValue);

                await setDuckStatusAsRent({ duckId, rentedBy, rentedAt, deposit });
            }
        }

        const claimDuckTransaction = ifInvokedBy(RENT_DAPP_ADDRESS).methods(CLAIM_DUCK_METHOD_NAME).get();
        if (claimDuckTransaction) {
            const { args } = claimDuckTransaction;
            const duckId = args[0].toString();
            await unlockNft({ assetId: duckId, dApps: [NEW_HUNT_DAPP_ADDRESS, RENT_DAPP_ADDRESS] });
            await unlockFromRent({ duckId });
        }

        const sendDuckBackTransaction = ifInvokedBy(RENT_DAPP_ADDRESS)
            .methods(SEND_DUCK_BACK_METHOD_NAME, SEND_DUCK_BACK_METHOD_ADMIN_NAME)
            .get();
        if (sendDuckBackTransaction) {
            const { args } = sendDuckBackTransaction;
            const duckId = args[0].toString();
            await unlockNft({ assetId: duckId, dApps: [NEW_HUNT_DAPP_ADDRESS] });
            await sendDuckBack({ duckId });
        }
    }
};

export default processRental;
