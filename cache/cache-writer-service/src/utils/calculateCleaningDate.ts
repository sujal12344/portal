const calculateNFTCleaningDate = (): Date => {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate());
    return threeDaysAgo;
};

export default calculateNFTCleaningDate;
