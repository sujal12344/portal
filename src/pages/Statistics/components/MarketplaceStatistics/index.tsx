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

    const processAuctionData = (auctions: AuctionEntity[]) => {
        const counts = {
            byType: new Map<string, number>(),
            byStatus: new Map<string, number>(),
            total: auctions.length,
        };

        auctions.forEach((auction) => {
            counts.byType.set(auction.type, (counts.byType.get(auction.type) || 0) + 1);

            counts.byStatus.set(auction.status, (counts.byStatus.get(auction.status) || 0) + 1);
        });

        return counts;
    };

    const { byType, byStatus, total } = processAuctionData(allAuctions);
    const { byType: monthByType, byStatus: monthByStatus, total: monthTotal } = processAuctionData(monthAuctions);

    const getTimeSeriesArr = (arr: AuctionEntity[], type: string): Array<[number, number]> => {
        const result: Array<[number, number]> = [];
        const auctionCountMap = new Map<number, number>();

        for (const auction of arr) {
            if (auction.type === type) {
                const daysPassed = helperService.getDaysPassed(auction.startedAt);

                auctionCountMap.set(daysPassed, (auctionCountMap.get(daysPassed) || 0) + 1);
            }
        }
        auctionCountMap.forEach((count, daysPassed) => {
            result.push([daysPassed, count]);
        });

        return result.sort((a, b) => a[0] - b[0]);
    };

    const timeSeriesItems = getTimeSeriesArr(yearAuctions, 'ARTEFACT');
    const timeSeriesPetes = getTimeSeriesArr(yearAuctions, 'PETE');
    const timeSeriesDucks = getTimeSeriesArr(yearAuctions, ANIMAL_PREFIXES.DUCK);
    const timeSeriesTurtles = getTimeSeriesArr(yearAuctions, ANIMAL_PREFIXES.TURTLE);
    const timeSeriesCanines = getTimeSeriesArr(yearAuctions, ANIMAL_PREFIXES.CANI);

    const synchronizeArray = (arr) => {
        const sincArr = [...arr];

        const passedDaysSet: Set<number> = new Set();

        [
            ...timeSeriesItems,
            ...timeSeriesPetes,
            ...timeSeriesDucks,
            ...timeSeriesTurtles,
            ...timeSeriesCanines,
        ].forEach((item) => passedDaysSet.add(item[0]));

        const passedDays = Array.from(passedDaysSet).sort((a, b) => a - b);

        passedDays.forEach((day) => {
            if (!sincArr.some((obj) => obj[0] === day)) {
                sincArr.push([day, 0]);
            }
        });

        // Filtrar os elementos válidos (<= 366) e ordenar por dia
        return sincArr.filter((obj) => obj[0] && obj[0] <= 366).sort((a, b) => a[0] - b[0]);
    };

    const sincItems = synchronizeArray(timeSeriesItems);
    const sincPetes = synchronizeArray(timeSeriesPetes);
    const sincDucks = synchronizeArray(timeSeriesDucks);
    const sincTurtles = synchronizeArray(timeSeriesTurtles);
    const sincCanines = synchronizeArray(timeSeriesCanines);
    // TODO: ADD EAGLE HERE
    return (
        <div className={st.container}>
            <h2 className={st.label}>{t('statistics.marketplace.all_time')}</h2>
            <div className={st.totals}>
                <div className={st.group}>
                    <TotalItem title={t('statistics.marketplace.items')} value={String(byType.get('ARTEFACT') || 0)} />
                    <TotalItem title={t('statistics.marketplace.petes')} value={String(byType.get('PETE') || 0)} />
                    <TotalItem
                        title={t('statistics.marketplace.total_open')}
                        value={String(byStatus.get('open') || 0)}
                    />
                    <TotalItem
                        title={t('statistics.marketplace.total_finished')}
                        value={String(byStatus.get('finished') || 0)}
                    />
                    <TotalItem title={t('statistics.marketplace.total')} value={String(total)} />
                </div>
                <div className={st.group}>
                    <TotalItem
                        title={t('statistics.marketplace.ducks')}
                        value={String(byType.get(ANIMAL_PREFIXES.DUCK) || 0)}
                    />
                    <TotalItem
                        title={t('statistics.marketplace.turtles')}
                        value={String(byType.get(ANIMAL_PREFIXES.TURTLE) || 0)}
                    />
                    <TotalItem
                        title={t('statistics.marketplace.canines')}
                        value={String(byType.get(ANIMAL_PREFIXES.CANI) || 0)}
                    />
                    <TotalItem
                        title={t('statistics.marketplace.felines')}
                        value={String(byType.get(ANIMAL_PREFIXES.FELI) || 0)}
                    />
                    <TotalItem
                        title={t('statistics.marketplace.mutants')}
                        value={String(byType.get(ANIMAL_PREFIXES.MTNT) || 0)}
                    />
                </div>
            </div>
            <h2 className={st.label}>{t('statistics.marketplace.last_month')}</h2>
            <div className={st.totals}>
                <div className={st.group}>
                    <TotalItem
                        title={t('statistics.marketplace.items')}
                        value={String(monthByType.get('ARTEFACT') || 0)}
                    />
                    <TotalItem title={t('statistics.marketplace.petes')} value={String(monthByType.get('PETE') || 0)} />
                    <TotalItem
                        title={t('statistics.marketplace.total_open')}
                        value={String(monthByStatus.get('open') || 0)}
                    />
                    <TotalItem
                        title={t('statistics.marketplace.total_finished')}
                        value={String(monthByStatus.get('finished') || 0)}
                    />
                    <TotalItem title={t('statistics.marketplace.total')} value={String(monthTotal)} />
                </div>
                <div className={st.group}>
                    <TotalItem
                        title={t('statistics.marketplace.ducks')}
                        value={String(monthByType.get(ANIMAL_PREFIXES.DUCK) || 0)}
                    />
                    <TotalItem
                        title={t('statistics.marketplace.turtles')}
                        value={String(monthByType.get(ANIMAL_PREFIXES.TURTLE) || 0)}
                    />
                    <TotalItem
                        title={t('statistics.marketplace.canines')}
                        value={String(monthByType.get(ANIMAL_PREFIXES.CANI) || 0)}
                    />
                    <TotalItem
                        title={t('statistics.marketplace.felines')}
                        value={String(monthByType.get(ANIMAL_PREFIXES.FELI) || 0)}
                    />
                    <TotalItem
                        title={t('statistics.marketplace.mutants')}
                        value={String(monthByType.get(ANIMAL_PREFIXES.MTNT) || 0)}
                    />
                </div>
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
