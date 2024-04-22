import pricesBalanceService from './api/prices-and-balance';
import transactionService from './api/transaction';
import helperService from './api/helper';
import collectiveFarmsService from './api/collective-farm';
import userPageService from './api/user-page';
import ducksService from './api/ducks';
import breedingService from './api/breeding';
import artefactService from './api/artefact';
import farmingService from './api/legacyFarming';

/**
 * @deprecated use concrete service import instead
 */
// eslint-disable-next-line import/prefer-default-export
export const apiService = {
    getWavesPrice: pricesBalanceService.getWavesPrice,
    getEggPrice: pricesBalanceService.getEggPrice,
    getBalances: pricesBalanceService.getBalances,
    getEggsBalance: pricesBalanceService.getEggsBalance,
    getAssetBalance: pricesBalanceService.getAssetBalance,
    getWavesBalance: pricesBalanceService.getWavesBalance,
    getPuzzleAssetPrices: pricesBalanceService.getPuzzleAssetPrices,
    getOldEggsBalance: pricesBalanceService.getOldEggsBalance,
    getUserPageBalance: pricesBalanceService.getUserPageBalance,
    getAssetBalances: pricesBalanceService.getAssetBalances,
    getCollectiveFarms: collectiveFarmsService.getCollectiveFarms,
    assetIdAsFloat: helperService.assetIdAsFloat,
    fetchData: helperService.fetchData,
    getUserPageHistory: userPageService.getUserPageHistory,
    getMethodsForHistory: userPageService.getMethodsForHistory,
    getInvokesWithDucks: userPageService.getInvokesWithDucks,
    getMassTransfer: transactionService.getMassTransfer,
    getBreededDuck: breedingService.getBreededDuck,
    getReadyDucks: ducksService.getReadyDucks,
    getTransactionInfo: transactionService.getTransactionInfo,
    waitForTx: transactionService.waitForTx,
    getActiveBreedings: breedingService.getActiveBreedings,
    getBreedingFinishHeight: breedingService.getBreedingFinishHeight,
    getLootBoxesRemaining: artefactService.getLootBoxesRemaining,
    getTotalLiquidity: collectiveFarmsService.getTotalLiquidity,
    getArtefactTypeFromBox: artefactService.getArtefactTypeFromBox,
    getCollectiveFarmRewards: collectiveFarmsService.getCollectiveFarmRewards,
    getCommunityDuckVotes: ducksService.getCommunityDuckVotes,
    getSwopPromoDetails: helperService.getSwopPromoDetails,
    plainText: helperService.plainText,
    numberFormatter: helperService.numberFormatter,
    convertMillisecondsToDuckTimeString: ducksService.convertMillisecondsToDuckTimeString,
    addCanBreed: breedingService.addCanBreed,
    getOneDuckDetails: ducksService.getOneDuckDetails,
    getNftOwner: helperService.getNftOwner,
    getBlockchainHeight: helperService.getBlockchainHeight,
    calculateDuckFarmingDetails: farmingService.calculateDuckFarmingDetails,
    getNftsOnAddress: helperService.getNftsOnAddress,
    getCurrentWarsLap: ducksService.getCurrentWarsLap,
    getWarsLapByTs: ducksService.getWarsLapByTs,
    formatArtefactData: artefactService.formatArtefactData,
    getArtefactDetails: artefactService.getArtefactDetails,
    batchEntries: helperService.batchEntries,
    getArtefactImageUrl: artefactService.getArtefactImageUrl,
    getMonthlySalesUsd: pricesBalanceService.getMonthlySalesUsd,
    getPossiblePatterns: breedingService.getPossibleDucks,
    groupByRarity: breedingService.groupByRarity,
    getPossibleDucks: breedingService.getPossibleDucksChildrenNames,
    calculateGenotypeRarities: breedingService.calculateGenotypeRarities,
    calculateRarityOdds: breedingService.calculateRarityOdds,
};
