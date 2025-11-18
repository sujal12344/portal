import axios from 'axios';
import checkBlockchainHeight from './checkBlockchainHeight';
import checkNodeHealth from './checkNodeHealth';
import { INTERVAL_MS, SERVICES } from './constants';
import logger from './logger';
import { sendMessage } from './telegram';
import { EServices, ServiceHealthResult } from './types';

async function checkServices() {
    for (const { url, name } of SERVICES) {
        try {
            const response = await axios.get<ServiceHealthResult>(url);

            // Check blockchain height for both production and staging cache
            if (name === EServices.Cache || name === EServices.CacheStaging) {
                await checkBlockchainHeight(response.data.dependencies);
            }

            if (response.status === 200) {
                logger.info(`${name} Service is healthy.`);
            } else {
                sendMessage(`${name} Service is down!`);
            }
        } catch (error: any) {
            sendMessage(`${name} - ${error.message}`);
        }
    }

    // Check if our Waves nodes are lagging behind reference nodes
    try {
        await checkNodeHealth();
    } catch (error: any) {
        logger.error(`Node health check failed: ${error.message}`);
    }
}

setInterval(checkServices, INTERVAL_MS);

logger.info('Microservices health check script started with node health monitoring.');
