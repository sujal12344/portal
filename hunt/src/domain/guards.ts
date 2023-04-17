export const isAddress = (address: string): boolean => {
    return typeof address === 'string' && address.indexOf('3P') === 0;
};
