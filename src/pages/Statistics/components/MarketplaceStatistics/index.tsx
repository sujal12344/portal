import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { ANIMAL_PREFIXES } from '$shared/enums';
import { AuctionEntity } from '$shared/types/auctions';

import useAuctions from '$/hooks/marketplace/useAuctions';
import helperService from '$/services/api/helper';

import Chart from './Chart';
import st from './MarketplaceStatistics.module.css';
import TotalItem from './TotalItem';

const Statistics: FC = () => {
    const { t } = useTranslation();
    const resAuctions = useAuctions([]);

    // TODO: do this with an aggregate query and count it, so the load is a lot lighter
    const { data: allAuctions = [] } = resAuctions;
    const monthAuctions = allAuctions.filter((obj) => {
        const currentDate = new Date();
        const objDate = new Date(obj.startedAt);
        return objDate.getMonth() >= currentDate.getMonth() - 1 && objDate.getFullYear() === currentDate.getFullYear();
    });

    const yearAuctions = allAuctions.filter((auction) => {
        const currentYear = new Date().getFullYear();
        const auctionDate = new Date(auction.startedAt);
        return auctionDate.getFullYear() >= currentYear - 1;
    });

    const getAmountAuctionsByType = (auctions, type: string): number => {
        const filteredAuctions = auctions.filter((obj) => obj.type === type);
        return filteredAuctions.length;
    };

    const getTotalAuctionsByStatus = (auctionsList: AuctionEntity[], status: string): number => {
        const auctions = auctionsList ? auctionsList.filter((obj) => obj.status === status) : [];
        return auctions.length;
    };

    const getTimeSeriesArr = (arr: AuctionEntity[], type: string): Array<[number, number]> => {
        const result: Array<[number, number]> = [];
        const auctions = arr.filter((obj) => obj.type === type).sort((a, b) => a.startedAt - b.startedAt);
        const arrayDaysPassed = auctions.map((auction) => helperService.getDaysPassed(auction.startedAt));
        const distinctDaysPassed = new Set(arrayDaysPassed);
        distinctDaysPassed.forEach((daysPassed) => {
            const arrRes = arrayDaysPassed.filter((days) => days === daysPassed);
            result.push([daysPassed, arrRes.length]);
        });
        return result;
    };

    const timeSeriesItems = getTimeSeriesArr(yearAuctions, 'ARTEFACT');
    const timeSeriesPetes = getTimeSeriesArr(yearAuctions, 'PETE');
    const timeSeriesDucks = getTimeSeriesArr(yearAuctions, ANIMAL_PREFIXES.DUCK);
    const timeSeriesTurtles = getTimeSeriesArr(yearAuctions, ANIMAL_PREFIXES.TURTLE);
    const timeSeriesCanines = getTimeSeriesArr(yearAuctions, ANIMAL_PREFIXES.CANI);

    const sincronyzeArray = (arr) => {
        const sincArr = [...arr];
        const getPassedDays = (arr) => arr.map((obj) => obj[0]);
        const passedDays = getPassedDays(timeSeriesItems)
            .concat(getPassedDays(timeSeriesPetes))
            .concat(getPassedDays(timeSeriesDucks))
            .concat(getPassedDays(timeSeriesTurtles))
            .concat(getPassedDays(timeSeriesCanines))
            .sort((a, b) => b[0] - a[0]);
        for (let i = 0; i < passedDays.length; i++) {
            if (!sincArr.some((obj) => obj[0] === passedDays[i])) {
                sincArr.splice(i, 0, [passedDays[i], 0]);
            }
        }
        return sincArr.filter((obj) => obj[0] && obj[0] <= 366).sort((a, b) => b[0] - a[0]);
    };

    const sincItems = sincronyzeArray(timeSeriesItems);
    const sincPetes = sincronyzeArray(timeSeriesPetes);
    const sincDucks = sincronyzeArray(timeSeriesDucks);
    const sincTurtles = sincronyzeArray(timeSeriesTurtles);
    const sincCanines = sincronyzeArray(timeSeriesCanines);

    return (
        <div className={st.container}>
            <h2 className={st.label}>{t('statistics.marketplace.all_time')}</h2>
            <div className={st.totals}>
                <TotalItem
                    title={t('statistics.marketplace.items')}
                    value={String(getAmountAuctionsByType(allAuctions, 'ARTEFACT'))}
                />
                <TotalItem
                    title={t('statistics.marketplace.petes')}
                    value={String(getAmountAuctionsByType(allAuctions, 'PETE'))}
                />
                <TotalItem
                    title={t('statistics.marketplace.ducks')}
                    value={String(getAmountAuctionsByType(allAuctions, ANIMAL_PREFIXES.DUCK))}
                />
                <TotalItem
                    title={t('statistics.marketplace.turtles')}
                    value={String(getAmountAuctionsByType(allAuctions, ANIMAL_PREFIXES.TURTLE))}
                />
                <TotalItem
                    title={t('statistics.marketplace.canines')}
                    value={String(getAmountAuctionsByType(allAuctions, ANIMAL_PREFIXES.CANI))}
                />
                <TotalItem
                    title={t('statistics.marketplace.total_open')}
                    value={String(getTotalAuctionsByStatus(allAuctions, 'open'))}
                />
                <TotalItem
                    title={t('statistics.marketplace.total_finished')}
                    value={String(getTotalAuctionsByStatus(allAuctions, 'finished'))}
                />
                <TotalItem title={t('statistics.marketplace.total')} value={String(allAuctions.length)} />
            </div>
            <h2 className={st.label}>{t('statistics.marketplace.last_month')}</h2>
            <div className={st.totals}>
                <TotalItem
                    title={t('statistics.marketplace.items')}
                    value={String(getAmountAuctionsByType(monthAuctions, 'ARTEFACT'))}
                />
                <TotalItem
                    title={t('statistics.marketplace.petes')}
                    value={String(getAmountAuctionsByType(monthAuctions, 'PETE'))}
                />
                <TotalItem
                    title={t('statistics.marketplace.ducks')}
                    value={String(getAmountAuctionsByType(monthAuctions, ANIMAL_PREFIXES.DUCK))}
                />
                <TotalItem
                    title={t('statistics.marketplace.turtles')}
                    value={String(getAmountAuctionsByType(monthAuctions, ANIMAL_PREFIXES.TURTLE))}
                />
                <TotalItem
                    title={t('statistics.marketplace.canines')}
                    value={String(getAmountAuctionsByType(monthAuctions, ANIMAL_PREFIXES.CANI))}
                />
                <TotalItem
                    title={t('statistics.marketplace.total_open')}
                    value={String(getTotalAuctionsByStatus(monthAuctions, 'open'))}
                />
                <TotalItem
                    title={t('statistics.marketplace.total_finished')}
                    value={String(getTotalAuctionsByStatus(monthAuctions, 'finished'))}
                />
                <TotalItem title={t('statistics.marketplace.total')} value={String(monthAuctions.length)} />
            </div>
            <div className={st.main}>
                <Chart
                    items={sincItems}
                    petes={sincPetes}
                    ducks={sincDucks}
                    turtles={sincTurtles}
                    canines={sincCanines}
                />
            </div>
        </div>
    );
};

export default Statistics;
