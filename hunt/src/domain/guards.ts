export const isAddress = (address: string): boolean => {
    return (
        typeof address === 'string' &&
        (address.indexOf('3P') === 0 || address.indexOf('3M') === 0 || address.indexOf('3N') === 0)
    );
};
