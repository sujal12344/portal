import statisticsRepository from '../repository/statistics-repository';
import { IStatistics, StatisticsTimeSeriesResult } from '../types/statistics';
import { ANIMAL_PREFIXES } from '../utils/animal_prefixes';

class StatisticsServices {
    async getTotalValues(from: Date, to: Date) {
        const data = await statisticsRepository.getTotalValues(from, to);

        return data;
    }
    async getTotalValuesTRTL(from: Date, to: Date) {
        const data = await statisticsRepository.getTotalValuesTRTL(from, to);

        return data;
    }
    async getTotalValuesCANI(from: Date, to: Date) {
        const data = await statisticsRepository.getTotalValuesCANI(from, to);

        return data;
    }

    async getTimeSeries(from: Date, to: Date) {
        const data = await statisticsRepository.getTimeSeries(from, to);

        return data;
    }
    async getTimeSeriesTRTL(from: Date, to: Date) {
        const data = await statisticsRepository.getTimeSeriesTRTL(from, to);

        return data;
    }
    async getTimeSeriesCANI(from: Date, to: Date) {
        const data = await statisticsRepository.getTimeSeriesCANI(from, to);

        return data;
    }

    async getNftStatistics(from: Date, to: Date) {
        const totalValues = Object.values(ANIMAL_PREFIXES).map((animalPrefix) =>
            statisticsRepository.getTotalValuesInternal(from, to, animalPrefix),
        );
        const lastMonth = new Date(to);
        lastMonth.setMonth(to.getMonth() - 1);

        const totalValuesLastMonth = Object.values(ANIMAL_PREFIXES).map((animalPrefix) =>
            statisticsRepository.getTotalValuesInternal(lastMonth, to, animalPrefix),
        );

        const timeSeries = Object.values(ANIMAL_PREFIXES).map((animalPrefix) =>
            statisticsRepository.getTimeSeriesInternal(from, to, animalPrefix),
        );
        const dataTotalValues = await Promise.all<IStatistics>(totalValues);
        const dataTotalValuesLastMonth = await Promise.all<IStatistics>(totalValuesLastMonth);
        const dataTimeSeries = await Promise.all<StatisticsTimeSeriesResult>(timeSeries);

        const nftStatistics = Object.values(ANIMAL_PREFIXES).map((animalPrefix, i) => ({
            type: animalPrefix,
            totalValues: dataTotalValues[i],
            totalValuesLastMonth: dataTotalValuesLastMonth[i],
            timeSeries: dataTimeSeries[i],
        }));
        return nftStatistics;
    }
}

const statisticsServices = new StatisticsServices();

export default statisticsServices;
