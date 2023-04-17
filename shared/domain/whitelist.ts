const ADDRESSES = [
    '3PCADhxFTuvNQ7faQJtrvY21Uw9Bf1Mdymu',
    '3P44yqcpfhPF2iC1nptm2ZJCTaN7VYhz9og',
    '3PGDBqydxV1QvutiaoHaZy1xxcMojQeY66e',
    '3PMug5UatkihSzm4heNckw7tFk2rvpPFg1x',
    '3P44yqcpfhPF2iC1nptm2ZJCTaN7VYhz9og',
];

const WHITELIST_MAP = ADDRESSES.reduce((acc, address) => {
    // eslint-disable-next-line no-param-reassign
    acc[address] = undefined;
    return acc;
}, {});

export const checkIsWhitelisted = (address: string): boolean => {
    return WHITELIST_MAP.hasOwnProperty(address);
};
