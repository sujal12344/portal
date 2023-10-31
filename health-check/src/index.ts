import axios from 'axios';
import logger from './logger';
import { sendMessage } from './telegram';
import { EServices, ServiceHealthResult } from './types';
import { INTERVAL_MS, SERVICES } from './constants';
import checkBlockchainHeight from './checkBlockchainHeight';

async function checkServices() {
    for (const { url, name } of SERVICES) {
        try {
            const response = await axios.get<ServiceHealthResult>(url);

            if (name === EServices.Cache) {
                await checkBlockchainHeight(response.data.dependencies);
            }

            if (response.status === 200) {
                logger.info(`${name} Service is healthy.`);
            } else {
                sendMessage(`${name} Service is down!`);
            }
        } catch (error: any) {
            sendMessage(`Error checking service at ${url}: ${error.message}`);
        }
    }
}

setInterval(checkServices, INTERVAL_MS);

logger.info('Microservices health check script started.');
