export const isAddress = (address: unknown): address is addressId => {
    return typeof address === 'string' && address.indexOf('3P') === 0;
};
