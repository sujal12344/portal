import pricesAndBalanceService from '../../../services/Prices&BalanceService';

let wavesUpdatedTimestamp = 0;
let wavesCachedPrice = 0;
let eggUpdatedTimestamp = 0;
let eggCachedPrice = 0;

const getWavesPrice = async (): Promise<number> => {
    if (Math.abs(wavesUpdatedTimestamp - Date.now()) < 600000 && !!wavesCachedPrice && wavesCachedPrice !== 0) {
        return wavesCachedPrice;
    }
    wavesCachedPrice = await pricesAndBalanceService.getWavesPrice();
    wavesUpdatedTimestamp = Date.now();
    return wavesCachedPrice;
};

const getEggPrice = async (): Promise<number> => {
    if (Math.abs(eggUpdatedTimestamp - Date.now()) < 600000 && !!eggCachedPrice && eggCachedPrice !== 0) {
        return eggCachedPrice;
    }
    eggCachedPrice = await pricesAndBalanceService.getEggPrice();
    eggUpdatedTimestamp = Date.now();
    return eggCachedPrice;
};

export { getEggPrice, getWavesPrice };
