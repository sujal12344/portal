import web3 from 'web3';

export const checkEthereumAddress = (address: string): boolean => {
    try {
        web3.utils.toChecksumAddress(address);

        return true;
    } catch (e) {
        return false;
    }
};

export const toEthereumAddress = (address: string): string => web3.utils.toChecksumAddress(address);
