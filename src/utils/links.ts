import { getEnv } from '$shared/utils';

const getWavesExplorerLink = (id: string): string => {
    const env = getEnv();
    const urlPath = env === 'production' ? '' : `?network=testnet`;

    return `https://wavesexplorer.com/transactions/${id}${urlPath}`;
};

export default getWavesExplorerLink;
