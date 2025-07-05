import CommonUrlRecord from '$shared/structures/CommonUrlRecord';
import { isDevEnv, isDevOnlyEnv } from '$shared/utils';

class FrontendUrlRecord extends CommonUrlRecord {
    get DUXPLORER_URL() {
        return import.meta.env.VITE_DUXPLORER_URL || 'https://node2.duxplorer.com';
    }

    get RESERVE_DUXPLORER_URL() {
        return import.meta.env.VITE_RESERVE_DUXPLORER_URL || 'https://duxplorer.com';
    }
    get BACKEND_SWOPFI_URL() {
        return import.meta.env.VITE_BACKEND_SWOPFI_URL || 'https://backend.swop.fi';
    }

    get DOMAIN_HOST() {
        return import.meta.env.VITE_DOMAIN_HOST || window.location.hostname;
    }

    get APP_URL() {
        return (
            import.meta.env.VITE_APP_URL ||
            (isDevOnlyEnv() ? `http://${this.DOMAIN_HOST}:3000` : `https://${this.DOMAIN_HOST}`)
        );
    }

    get HUNT_SERVICE_HOST() {
        return import.meta.env.VITE_HUNT_SERVICE_HOST || `${this.DOMAIN_HOST}:9001`;
    }

    get HUNT_WEB_SOCKET_URL() {
        return import.meta.env.VITE_HUNT_WEB_SOCKET_URL || `ws://${this.HUNT_SERVICE_HOST}`;
    }

    get HUNT_SERVICE_URL() {
        return import.meta.env.VITE_HUNT_SERVICE_URL || `http://${this.HUNT_SERVICE_HOST}`;
    }

    get API_URL() {
        return (
            import.meta.env.VITE_API_URL ||
            (isDevOnlyEnv() ? `http://${this.DOMAIN_HOST}:8000/api` : `${this.APP_URL}/api`)
        );
    }

    get SCAN_URL() {
        return (
            import.meta.env.VITE_SCAN_URL || (isDevOnlyEnv() ? `http://${this.DOMAIN_HOST}:5001` : `${this.API_URL}/v0`)
        );
    }

    get BLOCKCHAIN_URL() {
        return import.meta.env.VITE_BLOCKCHAIN_URL || `${this.API_URL}/blockchain`;
    }

    get IMAGES_SERVICE_URI() {
        return import.meta.env.VITE_IMAGES_SERVICE_URI || this.IMAGES_SERVICE_URL;
    }

    get CACHE_READER_URL() {
        const STAGING_CACHE_READER_URL = 'https://cache.staging.wavesducks.com';
        return (
            import.meta.env.VITE_CACHE_READER_URL || (isDevEnv() ? `http://localhost:8005` : STAGING_CACHE_READER_URL)
        );
    }

    get ROUTING_SWOPFI_URL() {
        return import.meta.env.VITE_ROUTING_SWOPFI_URL || 'https://routing.swop.fi';
    }

    get DATA_SERVICE_URL() {
        return import.meta.env.VITE_DATA_SERVICE_URL || 'https://api.wavesplatform.com/v0';
    }

    get SWOP_EXCHANGE_URL() {
        return import.meta.env.VITE_SWOP_EXCHANGE_URL || 'https://swop.fi/exchange';
    }

    get DEPOSIT_WAVES_URL() {
        return (
            import.meta.env.VITE_DEPOSIT_WAVES_URL ||
            'https://puzzleswap.org/trade?asset1=9wc3LXNA4TEBsXyKtoLE9mrbDD7WMHXvXrCjZvabLAsi'
        );
    }

    get NODE_URL() {
        if (!import.meta.env.VITE_NODE_URL) {
            if (import.meta.env.VITE_NODE_ENV === 'production' || !import.meta.env.VITE_NODE_ENV) {
                return 'https://cluster.node.turtlenetwork.eu';
            }
            return 'https://testnet.node.blackturtle.eu';
        }
        return import.meta.env.VITE_NODE_URL;
    }

    get IMAGES_SERVICE_URL() {
        return (
            import.meta.env.VITE_IMAGES_SERVICE_URL ||
            (isDevOnlyEnv() ? `http://${this.DOMAIN_HOST}:8010` : `https://images.${this.DOMAIN_HOST}`)
        );
    }

    get RPC_URL() {
        return isDevEnv() ? 'https://rpc-testnet.w8.io' : 'https://rpc.w8.io';
    }

    get UNIT0_RPC_URL() {
        return isDevEnv() ? 'https://rpc-testnet.unit0.dev' : 'https://rpc.unit0.dev';
    }

    get UNIT0_BLOCK_EXPLORER_URL() {
        return isDevEnv() ? 'https://explorer-testnet.unit0.dev' : '';
    }
}

export const {
    APP_URL,
    DOMAIN_HOST,
    HUNT_WEB_SOCKET_URL,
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
    DUXPLORER_URL,
    RESERVE_DUXPLORER_URL,
    IMAGES_SERVICE_URL,
    STATICS_URL,
    CACHE_READER_URL,
    RPC_URL,
    UNIT0_RPC_URL,
} = new FrontendUrlRecord();
