/* eslint-disable @typescript-eslint/no-explicit-any */
import { TFunction } from 'react-i18next';

import { IArtefact } from '$shared/types';

import { getOrderByTypes, Tabs } from '$/components/old-pages/Portfolio/misc';
import ducksService from '$/services/api/ducks';

export const ITEMS_PER_PAGE = 12;

export const getItemsPerPage = ({ activeTab }: { activeTab: number }): number => {
    switch (activeTab) {
        case Tabs.Artefacts: {
            return 1000;
        }

        case Tabs.Rebirths:
        case Tabs.RebirthsDucks:
        case Tabs.RebirthsTurtles:
        case Tabs.RebirthsCanines:
        case Tabs.RebirthsFelines:
            return 5;

        default: {
            return ITEMS_PER_PAGE;
        }
    }
};

interface IGetItemsOnPage {
    currentPage: number;
    items: any[];
    t: TFunction;
    itemsPerPage: number;
    orderBy: string;
    orderByAsc: boolean;
}

export const getItemsOnPage = (data: IGetItemsOnPage): any[] => {
    const { currentPage = 1, items = [], t, itemsPerPage, orderBy, orderByAsc } = data;

    const startPosition = (currentPage - 1) * itemsPerPage;
    const endPosition = startPosition + itemsPerPage;
    const orderDirectionValues = orderByAsc ? [-1, 1] : [1, -1];

    items.sort((a: any, b: any) => {
        switch (orderBy) {
            case getOrderByTypes(t).rarity: {
                if (a.rarity > b.rarity) {
                    return orderDirectionValues[0];
                }

                if (a.rarity < b.rarity) {
                    return orderDirectionValues[1];
                }

                return 0;
            }

            case getOrderByTypes(t).eggProduction: {
                const aEggProduction = parseFloat(a.farmingPower || a.farmingParams.estimatedFarmingPower);
                const bEggProduction = parseFloat(b.farmingPower || b.farmingParams.estimatedFarmingPower);

                if (aEggProduction > bEggProduction) {
                    return orderDirectionValues[0];
                }

                if (aEggProduction < bEggProduction) {
                    return orderDirectionValues[1];
                }

                return 0;
            }

            case getOrderByTypes(t).name: {
                const aDuckDetails = ducksService.getDuckParametersFromGenotype(a.name).duckDetails;
                const bDuckDetails = ducksService.getDuckParametersFromGenotype(b.name).duckDetails;

                if (aDuckDetails.name > bDuckDetails.name) {
                    return orderDirectionValues[0];
                }

                if (aDuckDetails.name < bDuckDetails.name) {
                    return orderDirectionValues[1];
                }

                return 0;
            }

            case getOrderByTypes(t).genes: {
                const aGenes = a.name.split('-')[1];
                const bGenes = b.name.split('-')[1];

                if (aGenes > bGenes) {
                    return orderDirectionValues[0];
                }

                if (aGenes < bGenes) {
                    return orderDirectionValues[1];
                }

                return 0;
            }

            case getOrderByTypes(t).generation: {
                const aGeneration = a.name.split('-')[2][0];
                const bGeneration = b.name.split('-')[2][0];

                if (aGeneration > bGeneration) {
                    return orderDirectionValues[0];
                }

                if (aGeneration < bGeneration) {
                    return orderDirectionValues[1];
                }

                return 0;
            }

            case getOrderByTypes(t).color: {
                const aGeneration = a.name.split('-')[2][1];
                const bGeneration = b.name.split('-')[2][1];

                if (aGeneration > bGeneration) {
                    return orderDirectionValues[0];
                }

                if (aGeneration < bGeneration) {
                    return orderDirectionValues[1];
                }

                return 0;
            }

            case getOrderByTypes(t).farmPower: {
                let aFarmPower = a.farmingPower;
                let bFarmPower = b.farmingPower;
                if (a.type === 'TRTL') {
                    aFarmPower = a.basePower;
                    bFarmPower = b.basePower;
                }
                if (aFarmPower > bFarmPower) {
                    return orderDirectionValues[0];
                }

                if (aFarmPower < bFarmPower) {
                    return orderDirectionValues[1];
                }

                return 0;
            }

            default: {
                if (a.issueHeight > b.issueHeight) {
                    return orderDirectionValues[0];
                }

                if (a.issueHeight < b.issueHeight) {
                    return orderDirectionValues[1];
                }

                return 0;
            }
        }
    });

    return items.slice(startPosition, endPosition);
};

interface IGetDucksForSelectedPerch {
    items: any;
    selectDuckForPerchColor: string | null;
}

export const getDucksForSelectedPerch = ({ items, selectDuckForPerchColor }: IGetDucksForSelectedPerch): any[] =>
    items[Tabs.AllDucks].filter(({ onSale, onFarming, inWars, name, onFarmingVegg }) => {
        const generation = name.split('-')[2].charAt(0);
        const color = name.split('-')[2].charAt(1);

        return (
            !onSale &&
            !onFarming &&
            !inWars &&
            !onFarmingVegg &&
            (color === selectDuckForPerchColor || generation === 'J')
        );
    });

interface IGetTurtlesForSelectedBeach {
    items: any;
    selectTurtleForBeachColor: string | null;
}

interface IGetMutantsForSelectedMutarium {
    items: any;
    selectMutantForMutariumColor: string | null;
}

interface IGetArtefactsForSelectedItem {
    Artefacts: any;
    selectArtefactForItems: IArtefact | null;
}

export const getArtefactsForSelectedItem = ({
    Artefacts,
    selectArtefactForItems,
}: IGetArtefactsForSelectedItem): any[] => Artefacts.filter((item) => item.name === selectArtefactForItems?.name);

export const getTurtlesForSelectedBeach = ({ items, selectTurtleForBeachColor }: IGetTurtlesForSelectedBeach): any[] =>
    items[Tabs.Turtles].filter(({ onSale, onFarming, name }) => {
        const color = name.split('-')[2][1];

        return !onSale && !onFarming && color === selectTurtleForBeachColor;
    });

export const getMutantsForSelectedMutarium = ({
    items,
    selectMutantForMutariumColor,
}: IGetMutantsForSelectedMutarium): any[] =>
    items[Tabs.Mutants].filter(({ onSale, onFarming, name }) => {
        const color = name.split('-')[2][1];

        return !onSale && !onFarming && color === selectMutantForMutariumColor;
    });

interface IGetCaninesForSelectedDocking {
    items: any;
    selectCanineForDockingColor: string | null;
}

export const getCaninesForSelectedDocking = ({
    items,
    selectCanineForDockingColor,
}: IGetCaninesForSelectedDocking): any[] =>
    items[Tabs.Canines].filter(({ onSale, onFarming, name }) => {
        const color = name.split('-')[2][1];

        return !onSale && !onFarming && color === selectCanineForDockingColor;
    });

interface IGetFelinesForSelectedBattleground {
    items: any;
    selectFelineForBattlegroundColor: string | null;
}

export const getFelinesForSelectedBattleground = ({
    items,
    selectFelineForBattlegroundColor,
}: IGetFelinesForSelectedBattleground): any[] =>
    items[Tabs.Felines].filter(({ onSale, onFarming, name }) => {
        const color = name.split('-')[2][1];

        return !onSale && !onFarming && color === selectFelineForBattlegroundColor;
    });
