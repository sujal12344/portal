import localCache from '../services/local-cache';
import { sendMessage } from '../services/telegram';
import basePowerProcessor from './processors/base-power-processor';
import processNftClear from './processors/clear-nft-processor';
import issueNumberProcessor from './processors/issue-number-processor';
import parentsProcessor from './processors/parents-processor';
import processUpdateNft from './processors/update-nft-processor';
import nftsOwnerProcessor from './processors/nft-owner-processor';

export default async function continuosProcesses() {
    const processes = [
        nftsOwnerProcessor,
        // processNftClear,
        // processUpdateNft,
        // issueNumberProcessor,
        // parentsProcessor,
        // basePowerProcessor,
    ];

    await localCache.init();
    // Execute the processes immediately
    sendMessage({ text: `SYNCING DATA STARTED ${process.env.NODE_ENV}` });
    for (const process of processes) {
        await process();
    }
    await sendMessage({ text: `SYNCING DATA FINISHED ${process.env.NODE_ENV}` });

    // Then execute them every 12 hours
    setInterval(async () => {
        sendMessage({ text: `SYNCING DATA STARTED ${process.env.NODE_ENV}` });
        for (const process of processes) {
            await process();
        }
        await sendMessage({ text: `SYNCING DATA FINISHED ${process.env.NODE_ENV}` });
    }, 43200000);
}
