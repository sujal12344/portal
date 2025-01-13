const calculateNFTCleaningDate = (): Date => {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    return threeDaysAgo;
};

export default calculateNFTCleaningDate;
