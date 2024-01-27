import DECIMALS from '$shared/domain/decimals';

import eggIcon from '$/assets/svg/egg.svg';
import veggIcon from '$/assets/svg/vegg.svg';
import spiceIcon from '$/assets/svg/spice.svg';
import turtleSpiceIcon from '$/assets/svg/turtles/turtle-spice.svg';
import duckIcon from '$/assets/svg/duck.svg';
import turtleIcon from '$/assets/svg/turtles/turtle-icon.svg';
import veggWithInfoIcon from '$/assets/svg/vegg-with-info.svg';
import eggWithInfoIcon from '$/assets/svg/egg-with-info.svg';
import capitalizationIcon from '$/assets/svg/farm-capitalization.svg';
import { Tabs } from '$/components/old-pages/Portfolio/misc';
import { separateThousands } from '$/utils/formatNumber';

const getDuckPrice = ({ loaded, ducksPrice, items }) => {
    if (ducksPrice !== '...') {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0,
            minimumFractionDigits: 0,
        }).format(ducksPrice);
    }

    return loaded && items[Tabs.AllDucks].length === 0 ? '...' : ducksPrice;
};

interface IGetItems {
    loaded: boolean;
    items: { [index: number]: any[] };
    stats: {
        ducksPrice: string;
        eggProductionActive: string;
        eggProduction: string;
        toClaim: string;
        toClaimSpice: string;
        spiceProductionActive: string;
        globalTurtleFarmingPower: string;
        shareUserTurtleFarmPower: string;
        userVeggFarmingPower: string;
        globalFarmingPowerVegg: string;
        toClaimVeggs: integer | string;
    };
    activeTab: number;
    availableToClaim: number;
}

type TGetItem = {
    isVisible: boolean;
    icon: string;
    value: string;
    tooltipText: string;
    title: string;
    tooltipValues?: string | number | Record<string, any>;
};

const getItems = ({ loaded, items, stats, activeTab, availableToClaim }: IGetItems): TGetItem[] => {
    const {
        ducksPrice,
        eggProductionActive,
        eggProduction,
        toClaim,
        spiceProductionActive,
        globalTurtleFarmingPower,
        shareUserTurtleFarmPower,
        toClaimVeggs,
        userVeggFarmingPower,
        globalFarmingPowerVegg,
    } = stats;
    const turtleTabs = [
        Tabs.Turtles,
        Tabs.TurtlesIdle,
        Tabs.TurtlesOnFarming,
        Tabs.TurtlesCanBreed,
        Tabs.TurtlesOnSale,
    ];
    const toClaimVegg = (Number(toClaimVeggs) / 1e8).toFixed(2);
    const shareVeggFarmingPower = (Number(userVeggFarmingPower) / Number(globalFarmingPowerVegg)) * 100;
    const duckTab = [Tabs.OnVeggFarming];
    const ducksFarmInfoStatsToclaim = duckTab.includes(activeTab)
        ? {
              isVisible: true,
              icon: veggWithInfoIcon,
              value: toClaimVeggs === '...' ? toClaimVeggs : toClaimVegg,
              tooltipText: 'portfolio.tooltips.vegg_to_claim',
              title: 'portfolio.vegg_to_claim',
          }
        : {
              isVisible: true,
              icon: eggWithInfoIcon,
              value: toClaim === '...' ? toClaim : separateThousands(Number(toClaim)),
              tooltipText: 'portfolio.tooltips.egg_to_claim',
              title: 'portfolio.egg_to_claim',
          };
    const ducksFarmInfoStatsFarmPower = duckTab.includes(activeTab)
        ? {
              isVisible: true,
              value:
                  eggProductionActive === '...'
                      ? userVeggFarmingPower
                      : separateThousands(Number(userVeggFarmingPower)),
              tooltipText: 'portfolio.tooltips.farming_power_vegg',
              icon: veggIcon,
              title: 'portfolio.farming_power',
              tooltipValues: {
                  globalDuckFarmPowerVegg: globalFarmingPowerVegg,
                  share: shareVeggFarmingPower.toFixed(2),
              },
          }
        : {
              isVisible: true,
              value:
                  eggProductionActive === '...' ? eggProductionActive : separateThousands(Number(eggProductionActive)),
              tooltipText: 'portfolio.tooltips.farming_power',
              icon: eggIcon,
              title: 'portfolio.farming_power',
              tooltipValues: { perMonthProduction: eggProduction },
          };
    return [
        turtleTabs.includes(activeTab)
            ? {
                  isVisible: true,
                  icon: turtleIcon,
                  value: loaded ? items[Tabs.Turtles]?.length : '...',
                  tooltipText: 'portfolio.tooltips.turtles_count',
                  title: 'portfolio.turtles_number',
              }
            : {
                  isVisible: true,
                  icon: duckIcon,
                  value: loaded ? items[Tabs.AllDucks].length : '...',
                  tooltipText: 'portfolio.tooltips.ducks_count',
                  title: 'portfolio.ducks_number',
              },
        {
            isVisible: !turtleTabs.includes(activeTab),
            icon: capitalizationIcon,
            value: getDuckPrice({ loaded, ducksPrice, items }),
            tooltipText: 'portfolio.tooltips.farm_capitalization',
            title: 'portfolio.ducks_price',
        },
        turtleTabs.includes(activeTab)
            ? {
                  isVisible: true,
                  value:
                      spiceProductionActive === '...'
                          ? spiceProductionActive
                          : separateThousands(Number(spiceProductionActive)),
                  tooltipText: 'portfolio.tooltips.spice_farming_power',
                  tooltipValues: { share: shareUserTurtleFarmPower, globalTurtleFarmPower: globalTurtleFarmingPower },
                  icon: turtleSpiceIcon,
                  title: 'portfolio.farming_power',
              }
            : ducksFarmInfoStatsFarmPower,
        turtleTabs.includes(activeTab)
            ? {
                  isVisible: true,
                  icon: spiceIcon,
                  value: separateThousands(Number((availableToClaim / DECIMALS.SPICE).toFixed(2))),
                  tooltipText: 'portfolio.tooltips.spice_to_claim',
                  title: 'portfolio.spice_to_claim',
              }
            : ducksFarmInfoStatsToclaim,
    ];
};

export default getItems;
