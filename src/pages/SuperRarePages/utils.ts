import axios from 'axios';

// eslint-disable-next-line import/prefer-default-export
export function checkIsAuctionActive(actionId: string): Promise<boolean> {
    return axios
        .get(
            `https://nodes.wavesnodes.com/addresses/data/3PEBtiSVLrqyYxGd76vXKu8FFWWsD1c5uYG/auction_${actionId}_status`,
        )
        .then(({ data }) => data.value === 'open')
        .catch(() => false);
}
