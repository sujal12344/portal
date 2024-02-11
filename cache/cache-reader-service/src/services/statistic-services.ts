import statisticsRepository from '../repository/statistics-repository';

class StatisticsServices {
    async getTotalValues(from: Date, to: Date) {
        const data = await statisticsRepository.getTotalValues(from, to);

        return data;
    }
    async getTotalValuesTRTL(from: Date, to: Date) {
        const data = await statisticsRepository.getTotalValuesTRTL(from, to);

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
}

const statisticsServices = new StatisticsServices();

export default statisticsServices;
