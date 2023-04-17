import CommonUrlRecord from '$shared/structures/CommonUrlRecord';
import { isDevOnlyEnv, isTestOnlyEnv } from '$shared/utils';

class BackendUrlRecord extends CommonUrlRecord {
    get DOMAIN_HOST() {
        if (process.env.DOMAIN_HOST) {
            return process.env.DOMAIN_HOST;
        }
        if (isDevOnlyEnv()) {
            return 'localhost';
        }
        if (isTestOnlyEnv()) {
            return 'staging.wavesducks.com';
        }

        return 'wavesducks.com';
    }

    get APP_URL() {
        if (process.env.APP_URL) {
            return process.env.APP_URL;
        }
        if (isDevOnlyEnv()) {
            return 'http://localhost';
        }
        if (isTestOnlyEnv()) {
            return 'https://staging.wavesducks.com';
        }

        return 'https://wavesducks.com';
    }

    get HUNT_SERVICE_URL() {
        return process.env.HUNT_SERVICE_URL || (isDevOnlyEnv() ? 'http://localhost:9001' : 'http://hunt:9001');
    }

    get API_URL() {
        return process.env.API_URL || (isDevOnlyEnv() ? 'http://localhost:8000/api' : `${this.APP_URL}/api`);
    }

    get PYTHON_MICROSERVICE_URL() {
        return isDevOnlyEnv() ? 'http://localhost:5001' : 'http://scan:5001';
    }

    get CACHE_READER_URL() {
        return process.env.CACHE_READER_URL || (isDevOnlyEnv() ? 'http://localhost:8005' : 'http://cache-reader:8005');
    }

    get CACHE_WRITER_URL() {
        return process.env.CACHE_WRITER_URL || (isDevOnlyEnv() ? 'http://localhost:8006' : 'http://cache-writer:8006');
    }

    get BLOCKCHAIN_URL() {
        if (process.env.BLOCKCHAIN_URL) {
            return process.env.BLOCKCHAIN_URL;
        }

        return `${this.API_URL}/blockchain`;
    }

    get SCAN_URL() {
        return process.env.SCAN_URL || this.PYTHON_MICROSERVICE_URL;
    }

    get IMAGES_SERVICE_URI() {
        if (process.env.IMAGES_SERVICE_URI) {
            return process.env.IMAGES_SERVICE_URI;
        }
        if (isDevOnlyEnv()) {
            return 'http://localhost:8010';
        }
        if (isTestOnlyEnv()) {
            return 'http://staging-waves-images:8010';
        }

        return 'http://ducks-image-service:8010';
    }
}

export const {
    APP_URL,
    DOMAIN_HOST,
    HUNT_SERVICE_URL,
    BACKEND_SWOPFI_URL,
    ROUTING_SWOPFI_URL,
    NODE_URL,
    BUY_EGGS_URL,
    BUY_WAVES_URL,
    DEPOSIT_WAVES_URL,
    DATA_SERVICE_URL,
    SWOP_EXCHANGE_URL,
    API_URL,
    BLOCKCHAIN_URL,
    SCAN_URL,
    PYTHON_MICROSERVICE_URL,
    CACHE_READER_URL,
    CACHE_WRITER_URL,
    DUXPLORER_URL,
    RESERVE_DUXPLORER_URL,
    IMAGES_SERVICE_URI,
    IMAGES_SERVICE_URL,
    STATICS_URL,
} = new BackendUrlRecord();
