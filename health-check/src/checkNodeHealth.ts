import axios from 'axios';
import { NODE_LAG_SENSITIVITY, NODES_TO_MONITOR } from './constants';
import logger from './logger';
import { sendMessage } from './telegram';

interface NodeHealthStatus {
    name: string;
    ourHeight: number;
    referenceHeight: number;
    lag: number;
    isHealthy: boolean;
}

// Track state to prevent spam
const nodeHealthState = new Map<string, { isHealthy: boolean; lastAlertTime: number; consecutiveFailures: number }>();

const ALERT_COOLDOWN_MS = 5 * 60 * 1000;

async function getNodeHeight(url: string): Promise<number | null> {
    try {
        const response = await axios.get<{ height: number }>(url, { timeout: 10000 });
        return response.data.height;
    } catch (error: any) {
        logger.error(`Failed to get height from ${url}: ${error.message}`);
        return null;
    }
}

export async function checkNodeHealth(): Promise<void> {
    const results: NodeHealthStatus[] = [];

    for (const node of NODES_TO_MONITOR) {
        const [ourHeight, referenceHeight] = await Promise.all([
            getNodeHeight(node.ourNode),
            getNodeHeight(node.referenceNode),
        ]);

        if (ourHeight === null || referenceHeight === null) {
            // Node unreachable, handle separately
            const state = nodeHealthState.get(node.name) || {
                isHealthy: true,
                lastAlertTime: 0,
                consecutiveFailures: 0,
            };
            state.consecutiveFailures++;

            if (state.consecutiveFailures >= 3 && Date.now() - state.lastAlertTime > ALERT_COOLDOWN_MS) {
                const errorMsg =
                    ourHeight === null
                        ? `${node.name} (${node.ourNode}) is UNREACHABLE (${state.consecutiveFailures} consecutive failures)`
                        : `Reference node for ${node.name} (${node.referenceNode}) is UNREACHABLE`;

                sendMessage(errorMsg);
                logger.error(errorMsg);
                state.lastAlertTime = Date.now();
            }

            nodeHealthState.set(node.name, state);
            continue;
        }

        const lag = referenceHeight - ourHeight;
        const isHealthy = lag <= NODE_LAG_SENSITIVITY;

        results.push({
            name: node.name,
            ourHeight,
            referenceHeight,
            lag,
            isHealthy,
        });

        const state = nodeHealthState.get(node.name) || {
            isHealthy: true,
            lastAlertTime: 0,
            consecutiveFailures: 0,
        };

        // Node became unhealthy
        if (!isHealthy && state.isHealthy) {
            const message =
                `${node.name} is LAGGING\n` +
                `Our node: ${ourHeight}\n` +
                `Reference: ${referenceHeight}\n` +
                `Behind by: ${lag} blocks (threshold: ${NODE_LAG_SENSITIVITY})`;

            sendMessage(message);
            logger.warn(message);

            state.isHealthy = false;
            state.lastAlertTime = Date.now();
            state.consecutiveFailures = 1;
        }
        // Node still unhealthy
        else if (!isHealthy && !state.isHealthy) {
            state.consecutiveFailures++;

            if (Date.now() - state.lastAlertTime > ALERT_COOLDOWN_MS) {
                const message =
                    `${node.name} STILL LAGGING (${state.consecutiveFailures} checks)\n` +
                    `Our node: ${ourHeight}\n` +
                    `Reference: ${referenceHeight}\n` +
                    `Behind by: ${lag} blocks`;

                sendMessage(message);
                logger.warn(message);
                state.lastAlertTime = Date.now();
            }
        }
        // Node recovered
        else if (isHealthy && !state.isHealthy) {
            const message =
                `${node.name} RECOVERED!\n` +
                `Our node: ${ourHeight}\n` +
                `Reference: ${referenceHeight}\n` +
                `Lag: ${lag} blocks (within threshold)`;

            sendMessage(message);
            logger.info(message);

            state.isHealthy = true;
            state.consecutiveFailures = 0;
        }
        // Node is healthy reset failure counter
        else {
            state.consecutiveFailures = 0;
        }

        nodeHealthState.set(node.name, state);
        logger.info(`${node.name}: our=${ourHeight}, ref=${referenceHeight}, lag=${lag}, healthy=${isHealthy}`);
    }
}

export default checkNodeHealth;
