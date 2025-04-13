import localCache from '../services/local-cache';
import sentryLoggerService from '../services/logger';
import '../services/logger/sentry';
import { editMessage, sendMessage } from '../services/telegram';
import processAchievements from './processors/cron-processors/achievements-processors';
import processNftClear from './processors/cron-processors/clear-nft-processor';
import issueNumberProcessor from './processors/cron-processors/issue-number-processor';
import parentsProcessor from './processors/cron-processors/parents-processor';
import processUpdateNft from './processors/cron-processors/update-nft-processor';
import nftsDistributionProcessor from './processors/nfts-distribution-processor';
import replaceStolenProcessor from './security-processors/replace-stolen-processors';
import farmingPowerProcessors from './processors/cron-processors/farming-power-processor';
import basePowerProcessors from './processors/cron-processors/base-power-processor';
import excludedProcessor from './processors/cron-processors/nft-excluded-processors';

export default async function continuosProcesses() {
    const processes = [
        excludedProcessor,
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
    processes: ((() => Promise<void>) | (() => Promise<{ success: boolean; error: any }>))[],
) => {
    let messageId: number | null = null;
    const processStatus: Record<string, string> = {};
    let isShuttingDown = false;

    const updateMessage = async () => {
        const statusText =
            Object.entries(processStatus)
                .map(([name, status]) => `🔄 ${name}: ${status}`)
                .join('\n') || 'No processes running.';

        const text = `📌 *Process Status (${process.env.NODE_ENV}):*\n\n${statusText}`;

        if (messageId) {
            await editMessage({ messageId, text });
        } else {
            const msg = await sendMessage({ text });
            messageId = msg?.message_id || null;
        }
    };

    for (const p of processes) {
        processStatus[p.name] = '⏳ In Progress';
    }
    await updateMessage();

    // Handle shutdown signals to mark unfinished processes as "Canceled"
    const handleShutdown = async () => {
        if (isShuttingDown) return;
        isShuttingDown = true;

        Object.keys(processStatus).forEach((name) => {
            if (processStatus[name] === '⏳ In Progress') {
                processStatus[name] = '🚫 Canceled';
            }
        });

        await updateMessage();
        process.exit(1);
    };

    process.on('SIGINT', handleShutdown); // CTRL+C (manual termination)
    process.on('SIGTERM', handleShutdown); // Kill command or server shutdown

    for (const p of processes) {
        const startTime = Date.now();
        try {
            await p();
            processStatus[p.name] = `✅ Completed (${((Date.now() - startTime) / 1000).toFixed(2)}s)`;
        } catch (e) {
            processStatus[p.name] = `❌ Error: ${e}`;
            sentryLoggerService.captureException(e, {
                extra: { message: `SYNCING DATA ERROR ${process.env.NODE_ENV} ${p.name} ${e}` },
            });
        }
        await updateMessage();
    }

    // Final update to consolidate everything
    await updateMessage();
};
