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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
        toClaimLegacys: integer | string;
        legacyFarmingPowers: integer | string;
        globalLegacyFarmingPowers: integer | string;
        farmingPower: integer | string;
        globalFarmingPower: integer | string;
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
        // toClaimLegacys,
        legacyFarmingPowers,
        globalLegacyFarmingPowers,
    } = stats;

    const turtleTabs = [
        Tabs.Turtles,
        Tabs.TurtlesIdle,
        Tabs.TurtlesOnFarming,
        Tabs.TurtlesCanBreed,
        Tabs.TurtlesOnSale,
    ];

    const toClaimVegg = (Number(toClaimVeggs) / 1e8).toFixed(2);
    // const toClaimLegacy = Number(toClaimLegacys).toFixed(2);
    const toClaims = (Number(toClaim) / 1e8).toFixed(2);
    const shareVeggFarmingPower = (Number(userVeggFarmingPower) / Number(globalFarmingPowerVegg)) * 100;
    const shareLegacyFarmingPower = (Number(legacyFarmingPowers) / Number(globalLegacyFarmingPowers)) * 100;
    const duckVeggFarmingTab = [Tabs.OnVeggFarming];
    const duckLegacyFarming = [Tabs.OnLegacyFarming];

    return [
        {
            isVisible: turtleTabs.includes(activeTab),
            icon: turtleIcon,
            value: loaded ? `${items[Tabs.Turtles]?.length}` : '...',
            tooltipText: 'portfolio.tooltips.turtles_count',
            title: 'portfolio.turtles_number',
        },
        {
            isVisible: turtleTabs.includes(activeTab),
            value:
                spiceProductionActive === '...'
                    ? spiceProductionActive
                    : separateThousands(Number(spiceProductionActive)),
            tooltipText: 'portfolio.tooltips.spice_farming_power',
            tooltipValues: { share: shareUserTurtleFarmPower, globalTurtleFarmPower: globalTurtleFarmingPower },
            icon: turtleSpiceIcon,
            title: 'portfolio.farming_power',
        },
        {
            isVisible: turtleTabs.includes(activeTab),
            icon: spiceIcon,
            value: separateThousands(Number((availableToClaim / DECIMALS.SPICE).toFixed(2))),
            tooltipText: 'portfolio.tooltips.spice_to_claim',
            title: 'portfolio.spice_to_claim',
        },
        {
            isVisible: !turtleTabs.includes(activeTab),
            icon: duckIcon,
            value: loaded ? `${items[Tabs.AllDucks].length}` : '...',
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
        {
            isVisible:
                !turtleTabs.includes(activeTab) &&
                !duckVeggFarmingTab.includes(activeTab) &&
                !duckLegacyFarming.includes(activeTab),
            icon: eggWithInfoIcon,
            value: toClaim === '...' ? null : toClaims,
            tooltipText: 'portfolio.tooltips.egg_to_claim',
            title: 'portfolio.egg_to_claim',
        },
        {
            isVisible:
                !turtleTabs.includes(activeTab) &&
                !duckVeggFarmingTab.includes(activeTab) &&
                !duckLegacyFarming.includes(activeTab),
            value: eggProductionActive === '...' ? eggProductionActive : separateThousands(Number(eggProductionActive)),
            tooltipText: 'portfolio.tooltips.farming_power',
            icon: eggIcon,
            title: 'portfolio.farming_power',
            tooltipValues: { perMonthProduction: eggProduction },
        },
        {
            isVisible: duckVeggFarmingTab.includes(activeTab),
            icon: veggWithInfoIcon,
            value: toClaimVeggs === '...' ? toClaimVeggs : toClaimVegg,
            tooltipText: 'portfolio.tooltips.vegg_to_claim',
            title: 'portfolio.vegg_to_claim',
        },
        {
            isVisible: duckVeggFarmingTab.includes(activeTab),
            value:
                eggProductionActive === '...' ? userVeggFarmingPower : separateThousands(Number(userVeggFarmingPower)),
            tooltipText: 'portfolio.tooltips.farming_power_vegg',
            icon: veggIcon,
            title: 'portfolio.farming_power',
            tooltipValues: {
                globalDuckFarmPowerVegg: globalFarmingPowerVegg,
                share: shareVeggFarmingPower.toFixed(2),
            },
        },
        {
            isVisible: duckLegacyFarming.includes(activeTab),
            value: 'DISABLED',
            tooltipText: 'portfolio.tooltips.farming_power',
            icon: eggIcon,
            title: 'portfolio.farming_power',
            tooltipValues: {
                globalDuckFarmPowerVegg: globalLegacyFarmingPowers,
                share: shareLegacyFarmingPower.toFixed(2),
            },
        },
        {
            isVisible: duckLegacyFarming.includes(activeTab),
            icon: eggWithInfoIcon,
            value: 'DISABLED',
            tooltipText: 'portfolio.tooltips.egg_to_claim',
            title: 'portfolio.egg_to_claim',
        },
    ];
};

export default getItems;
