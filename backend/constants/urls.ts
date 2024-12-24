import CommonUrlRecord from '$shared/structures/CommonUrlRecord';
import { isDevOnlyEnv, isTestOnlyEnv } from '$shared/utils';

class BackendUrlRecord extends CommonUrlRecord {
    get ROUTING_SWOPFI_URL() {
        return process.env.ROUTING_SWOPFI_URL || 'https://routing.swop.fi';
    }

    get DATA_SERVICE_URL() {
        return process.env.DATA_SERVICE_URL || 'https://api.wavesplatform.com/v0';
    }

    get SWOP_EXCHANGE_URL() {
        return process.env.SWOP_EXCHANGE_URL || 'https://swop.fi/exchange';
    }

    get DEPOSIT_WAVES_URL() {
        return process.env.DEPOSIT_WAVES_URL || 'https://waves.exchange/deposit/WAVES';
    }

    get NODE_URL() {
        if (!process.env.NODE_URL) {
            if (process.env.NODE_ENV === 'production' || !process.env.NODE_ENV) {
                return 'https://cluster.node.turtlenetwork.eu';
            }
            return 'https://testnet.node.blackturtle.eu';
        }
        return process.env.NODE_URL;
    }

    get IMAGES_SERVICE_URL() {
        return (
            process.env.IMAGES_SERVICE_URL ||
            (isDevOnlyEnv() ? `http://${this.DOMAIN_HOST}:8010` : `https://images.${this.DOMAIN_HOST}`)
        );
    }

    get DUXPLORER_URL() {
        return process.env.DUXPLORER_URL || 'https://node2.duxplorer.com';
    }

    get RESERVE_DUXPLORER_URL() {
        return process.env.RESERVE_DUXPLORER_URL || 'https://duxplorer.com';
    }

    get BACKEND_SWOPFI_URL() {
        return process.env.BACKEND_SWOPFI_URL || 'https://backend.swop.fi';
    }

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
        return (
            process.env.CACHE_READER_URL ||
            (isDevOnlyEnv()
                ? 'http://localhost:8005'
                : isTestOnlyEnv()
                  ? 'https://cache.staging.wavesducks.com'
                  : 'https://cache.wavesducks.com')
        );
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
        if (process.env.VITE_IMAGES_SERVICE_URI) {
            return process.env.VITE_IMAGES_SERVICE_URI;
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
    DEPOSIT_WAVES_URL,
    DATA_SERVICE_URL,
    //SWOP_EXCHANGE_URL,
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
