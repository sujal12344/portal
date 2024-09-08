import localCache from '../services/local-cache';
import { sendMessage } from '../services/telegram';
import basePowerTurtleProcessor from './processors/base-power-processor';
import processNftClear from './processors/clear-nft-processor';
import issueNumberProcessor from './processors/issue-number-processor';
import parentsToDuckProcessor from './processors/parents-processor';
import processUpdateNft from './processors/update-nft-processor';

export default async function continuosProcesses() {
    const processes = [
        processNftClear,
        processUpdateNft,
        issueNumberProcessor,
        parentsToDuckProcessor,
        basePowerTurtleProcessor,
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
