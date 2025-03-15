import localCache from '../services/local-cache';
import sentryLoggerService from '../services/logger';
import '../services/logger/sentry';
import { sendMessage } from '../services/telegram';
import processAchievements from './processors/cron-processors/achievements-processors';
import processNftClear from './processors/cron-processors/clear-nft-processor';
import issueNumberProcessor from './processors/cron-processors/issue-number-processor';
import parentsProcessor from './processors/cron-processors/parents-processor';
import processUpdateNft from './processors/cron-processors/update-nft-processor';
import nftsDistributionProcessor from './processors/nfts-distribution-processor';
import replaceStolenProcessor from './security-processors/replace-stolen-processors';
import farmingPowerProcessors from './processors/cron-processors/farming-power-processor';
import basePowerProcessors from './processors/cron-processors/base-power-processor';

export default async function continuosProcesses() {
    const processes = [
        processNftClear,
        processUpdateNft,
        basePowerProcessors,
        farmingPowerProcessors,
        issueNumberProcessor,
        replaceStolenProcessor,
        nftsDistributionProcessor,
        parentsProcessor,
        processAchievements,
    ];

    await localCache.init();
    // Execute the processes immediately
    await LogProcesses(processes);

    // Then execute them every 12 hours
    setInterval(async () => {
        await LogProcesses(processes);
    }, 43200000);
}

const LogProcesses = async (
    processes: (
        | (() => Promise<void>)
        | (() => Promise<{
              success: boolean;
              error: any;
          }>)
    )[],
) => {
    sendMessage({ text: `SYNCING DATA STARTED ${process.env.NODE_ENV}` });
    for (const p of processes) {
        const startTime = Date.now();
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
        sendMessage({
            text: `SYNCING DATA FINISHED ${process.env.NODE_ENV} ${p.name} in ${(Date.now() - startTime) / 1000} seconds`,
        });
    }
    await sendMessage({ text: `SYNCING DATA FINISHED ${process.env.NODE_ENV}` });
};
