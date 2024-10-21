import localCache from '../services/local-cache';
import { sendMessage } from '../services/telegram';
import basePowerProcessor from './processors/base-power-processor';
import processNftClear from './processors/clear-nft-processor';
import issueNumberProcessor from './processors/issue-number-processor';
import parentsProcessor from './processors/parents-processor';
import processUpdateNft from './processors/update-nft-processor';
import replaceStolenProcessor from './security-processors/replace-stolen-processors';
import processAchievements from './processors/achievements-processors';
import nftsOwnerProcessor from './processors/nft-owner-processor';
import excludedProcessor from './processors/nft-excluded-processors';
import farmingPowerProcessors from './processors/farming-power-processor';

export default async function continuosProcesses() {
    const processes = [
        processNftClear,
        processUpdateNft,
        nftsOwnerProcessor,
        issueNumberProcessor,
        parentsProcessor,
        replaceStolenProcessor,
        basePowerProcessor,
        excludedProcessor,
        processAchievements,
        farmingPowerProcessors,
    ];

    await localCache.init();
    // Execute the processes immediately
    sendMessage({ text: `SYNCING DATA STARTED ${process.env.NODE_ENV}` });
    for (const p of processes) {
        sendMessage({ text: `SYNCING DATA STARTED ${process.env.NODE_ENV} ${p.name}` });
        try {
            await p();
        } catch (e) {
            console.error(e);
            sendMessage({ text: `SYNCING DATA ERROR ${process.env.NODE_ENV} ${p.name} ${e}` });
        }
        sendMessage({ text: `SYNCING DATA FINISHED ${process.env.NODE_ENV} ${p.name}` });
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
