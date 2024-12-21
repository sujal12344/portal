abstract class CommonUrlRecord {
    abstract get DOMAIN_HOST(): string;
    abstract get API_URL(): string;
    abstract get IMAGES_SERVICE_URI(): string;
    abstract get APP_URL(): string;
    abstract get SCAN_URL(): string;
    abstract get BLOCKCHAIN_URL(): string;
    abstract get CACHE_READER_URL(): string;

    STATICS_URL = 'https://static.wavesducks.com';
}

export default CommonUrlRecord;
