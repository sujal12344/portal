import APP_CONFIGS from '$shared/constants/configs';

const configsMap = new Map<string, number>([
    [APP_CONFIGS.DUCK_HUNT.SEND_LOCATION_INTERVAL, 5_000],
    [APP_CONFIGS.DUCK_HUNT.LOCATION_APPROXIMATION, 50],
]);

export default configsMap;
