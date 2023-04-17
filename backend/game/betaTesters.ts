// const checkGameAvailableForAddress = (address: string): Promise<boolean> => WhitelistModel.countDocuments({ address }).then((count) => count > 0)
const checkGameAvailableForAddress = (_address: string): Promise<boolean> => Promise.resolve(true);

export default checkGameAvailableForAddress;
