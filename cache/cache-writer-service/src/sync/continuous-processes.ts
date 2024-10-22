import '../services/logger/sentry';
import sentryLoggerService, { withDate } from '../services/logger';
import localCache from '../services/local-cache';
import { sendMessage } from '../services/telegram';
import processNftClear from './processors/clear-nft-processor';
import issueNumberProcessor from './processors/issue-number-processor';
import parentsProcessor from './processors/parents-processor';
import processUpdateNft from './processors/update-nft-processor';
import replaceStolenProcessor from './security-processors/replace-stolen-processors';
import processAchievements from './processors/achievements-processors';
import nftsOwnerProcessor from './processors/nft-owner-processor';
import farmingPowerProcessors from './processors/farming-power-processor';

export default async function continuosProcesses() {
    const processes = [
        farmingPowerProcessors,
        processAchievements,
        replaceStolenProcessor,
        processNftClear,
        processUpdateNft,
        nftsOwnerProcessor,
        issueNumberProcessor,
        parentsProcessor,
    ];

    await localCache.init();
    // Execute the processes immediately
    sendMessage({ text: `SYNCING DATA STARTED ${process.env.NODE_ENV}` });
    for (const p of processes) {
        sendMessage({ text: `SYNCING DATA STARTED ${process.env.NODE_ENV} ${p.name}` });
        try {
            await p();
        } catch (e) {
            try {
                sentryLoggerService.captureException(e, {
                    extra: { message: `SYNCING DATA ERROR ${process.env.NODE_ENV} ${p.name} ${e}` },
                });
                sendMessage({ text: `SYNCING DATA ERROR ${process.env.NODE_ENV} ${p.name} ${e}` });
            } catch (e) {
                console.error(`Error sending message to telegram: ${e}`);
            }
        }
        sendMessage({ text: `SYNCING DATA FINISHED ${process.env.NODE_ENV} ${p.name}` });
    }
    await sendMessage({ text: `SYNCING DATA FINISHED ${process.env.NODE_ENV}` });

    // Then execute them every 12 hours
    setInterval(async () => {
        sendMessage({ text: `SYNCING DATA STARTED INTERVAL ${process.env.NODE_ENV}` });
        for (const p of processes) {
            sendMessage({ text: `SYNCING DATA STARTED INTERVAL ${process.env.NODE_ENV} ${p.name}` });
            try {
                await p();
            } catch (e) {
                sentryLoggerService.captureException(e, {
                    extra: { message: `SYNCING DATA ERROR INTERVAL ${process.env.NODE_ENV} ${p.name} ${e}` },
                });
                sendMessage({ text: `SYNCING DATA ERROR INTERVAL ${process.env.NODE_ENV} ${p.name} ${e}` });
            }
            sendMessage({ text: `SYNCING DATA FINISHED INTERVAL ${process.env.NODE_ENV} ${p.name}` });
        }
        await sendMessage({ text: `SYNCING DATA FINISHED INTERVAL ${process.env.NODE_ENV}` });
    }, 43200000);
}
