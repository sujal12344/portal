import localCache from '../services/local-cache';
import { sendMessage } from '../services/telegram';
import processNftClear from './processors/clear-nft-processor';
import issueNumberProcessor from './processors/issue-number-processor';
import parentsToDuckProcessor from './processors/parents-processor';
import processUpdateNft from './processors/update-nft-processor';

export default async function continuosProcesses() {
    const processes = [processNftClear, processUpdateNft, issueNumberProcessor, parentsToDuckProcessor];

    await localCache.init();
    // Execute the processes immediately
    if (process.env.NODE_ENV === 'production') await sendMessage({ text: 'SYNCING DATA STARTED' });
    for (const process of processes) {
        await process();
    }
    if (process.env.NODE_ENV === 'production') await sendMessage({ text: 'SYNCING DATA FINISHED' });

    // Then execute them every 12 hours
    setInterval(async () => {
        if (process.env.NODE_ENV === 'production') await sendMessage({ text: 'SYNCING DATA STARTED' });
        for (const process of processes) {
            await process();
        }
        if (process.env.NODE_ENV === 'production') await sendMessage({ text: 'SYNCING DATA FINISHED' });
    }, 43200000);
}
