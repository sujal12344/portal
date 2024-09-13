import DECIMALS from '$shared/domain/decimals';
import { AccountBoosterType } from '$shared/types/artefacts';

import eggIcon from '$/assets/svg/egg.svg';
import veggIcon from '$/assets/svg/vegg.svg';
import icoWaves from '$/assets/svg/waves.svg';
import spiceIcon from '$/assets/svg/spice.svg';
import turtleSpiceIcon from '$/assets/svg/turtles/turtle-spice.svg';
import duckIcon from '$/assets/svg/duck.svg';
import turtleIcon from '$/assets/svg/turtles/turtle-icon.svg';
import veggWithInfoIcon from '$/assets/svg/vegg-with-info.svg';
import eggWithInfoIcon from '$/assets/svg/egg-with-info.svg';
import feedIcon from '$/assets/svg/FEED.svg';
import capitalizationIcon from '$/assets/svg/farm-capitalization.svg';
import { Tabs } from '$/components/old-pages/Portfolio/misc';
import { separateThousands } from '$/utils/formatNumber';
import mutantIcon from '$/assets/svg/mutantBreedingIcon.svg';
import artefactService from '$/services/api/artefact';
import peteService from '$/services/api/pete';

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

interface typeReward {
    SPICE: number;
    EGG: number;
    FEED: number;
    VEGG: number;
}
interface mutantsFarmingData {
    totalGlobalFarmingData: typeReward;
    totalToClaim: typeReward;
    userFarminPower: typeReward;
}

interface IGetItems {
    loaded: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    items: { [index: number]: any[] };
    stats: {
        ducksPrice: string;
        ducksEggProduction: string;
        ducksEggProductionActive: string;
        ducksToClaim: string;
        caninesWavesProduction: string;
        caninesWavesProductionActivenumbe: string;
        caninesToClaim: string;
        felinesPeteProduction: string;
        felinesPeteProductionActive: string;
        felinesToClaim: string;
        spiceProduction: string;
        spiceTurtleProductionActive: string;
        globalTurtleFarmingPower: string;
        shareUserDuckFarmPower: string;
        shareUserTurtleFarmPower: string;
        shareUserCanineFarmPower: string;
        shareUserFelineFarmPower: string;
        toClaimVeggs: integer | string;
        userVeggFarmingPower: string;
        globalFarmingPowerVegg: string | integer;
        toClaimVegg: integer | string;
        globalFarmingPower: {
            ducks: number | string;
            canines: number | string;
            felines: number | string;
        };
        toClaimLegacys: integer | string;
        allMutantsDataFarming: mutantsFarmingData;
        globalLegacyFarmingPowers: string | integer;
        farmingPower: {
            ducks: number;
            canines: number;
            felines: number;
        };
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

type TGetBoosters = {
    accountBoosters: AccountBoosterType[];
    activeTab: number;
    loaded: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    items: { [index: number]: any[] };
};

type TGetBooster = {
    isVisible: boolean;
    icon: string;
    tooltipText: string;
    title: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tooltipValues?: string | number | Record<string, any>;
};

const turtleTabs = [Tabs.Turtles, Tabs.TurtlesIdle, Tabs.TurtlesOnFarming, Tabs.TurtlesCanBreed, Tabs.TurtlesOnSale];
const canineTabs = [Tabs.Canines, Tabs.CaninesIdle, Tabs.CaninesOnFarming, Tabs.CaninesCanBreed, Tabs.CaninesOnSale];

const felineTabs = [Tabs.Felines, Tabs.FelinesIdle, Tabs.FelinesOnFarming, Tabs.FelinesCanBreed, Tabs.FelinesOnSale];

export const getItems = ({ loaded, items, stats, activeTab, availableToClaim }: IGetItems): TGetItem[] => {
    const {
        ducksPrice,
        ducksEggProductionActive,
        ducksEggProduction,
        ducksToClaim,
        caninesToClaim,
        felinesPeteProductionActive,
        felinesToClaim,
        spiceTurtleProductionActive,
        globalTurtleFarmingPower,
        shareUserDuckFarmPower,
        shareUserTurtleFarmPower,
        shareUserCanineFarmPower,
        shareUserFelineFarmPower,
        toClaimVeggs,
        userVeggFarmingPower,
        globalFarmingPowerVegg,
        allMutantsDataFarming,
        globalFarmingPower,
    } = stats;

    const turtleTabs = [
        Tabs.Turtles,
        Tabs.TurtlesIdle,
        Tabs.TurtlesOnFarming,
        Tabs.TurtlesCanBreed,
        Tabs.TurtlesOnSale,
    ];
    const mutantTabs = [Tabs.Mutants];
    const canineTabs = [
        Tabs.Canines,
        Tabs.CaninesIdle,
        Tabs.CaninesOnFarming,
        Tabs.CaninesCanBreed,
        Tabs.CaninesOnSale,
    ];
    const felineTabs = [
        Tabs.Felines,
        Tabs.FelinesIdle,
        Tabs.FelinesOnFarming,
        Tabs.FelinesCanBreed,
        Tabs.FelinesOnSale,
    ];

    const showDefault = !(
        turtleTabs.includes(activeTab) ||
        canineTabs.includes(activeTab) ||
        felineTabs.includes(activeTab) ||
        mutantTabs.includes(activeTab)
    );

    const toClaimVegg = (Number(toClaimVeggs) / 1e8).toFixed(2);
    const toClaimsDucks = (Number(ducksToClaim) / 1e8).toFixed(2);
    const toClaimsCanines = (Number(caninesToClaim) / 1e8).toFixed(2);
    const toClaimsFelines = (Number(felinesToClaim) / 1e8).toFixed(2);
    const toClaimVeggCalc = (Number(toClaimVegg) / 1e8).toFixed(2);
    const shareVeggFarmingPower = (Number(userVeggFarmingPower) / Number(globalFarmingPowerVegg)) * 100;
    const duckVeggFarmingTab = [Tabs.OnVeggFarming];
    return [
        {
            isVisible: turtleTabs.includes(activeTab),
            icon: turtleIcon,
            value: loaded ? `${items[Tabs.Turtles]?.length}` : '...',
            tooltipText: 'portfolio.tooltips.turtles_count',
            title: 'animals.turtles',
        },
        {
            isVisible: turtleTabs.includes(activeTab),
            value:
                spiceTurtleProductionActive === '...'
                    ? spiceTurtleProductionActive
                    : separateThousands(Number(spiceTurtleProductionActive)),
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
            isVisible:
                !turtleTabs.includes(activeTab) && !mutantTabs.includes(activeTab) && canineTabs.includes(activeTab),
            icon: duckIcon,
            value: loaded ? `${items[Tabs.Canines].length}` : '...',
            tooltipText: 'portfolio.tooltips.canines_count',
            title: 'animals.canines',
        },
        {
            isVisible: canineTabs.includes(activeTab),
            icon: icoWaves,
            value: caninesToClaim === '...' ? '0' : toClaimsCanines,
            tooltipText: 'portfolio.tooltips.waves_to_claim_canines',
            title: 'portfolio.waves_to_claim',
        },
        {
            isVisible: canineTabs.includes(activeTab),
            value:
                stats.farmingPower && stats.farmingPower.canines
                    ? separateThousands(Number(stats.farmingPower.canines))
                    : '0',
            tooltipText: 'portfolio.tooltips.waves_farming_power',
            tooltipValues: {
                share: shareUserCanineFarmPower,
                globalCanineFarmPower:
                    globalFarmingPower && globalFarmingPower.canines ? globalFarmingPower.canines : 0,
            },
            icon: icoWaves,
            title: 'portfolio.farming_power',
        },
        {
            isVisible: felineTabs.includes(activeTab),
            icon: duckIcon,
            value: loaded ? `${items[Tabs.Felines].length}` : '...',
            tooltipText: 'portfolio.tooltips.felines_count',
            title: 'animals.felines',
        },
        {
            isVisible: felineTabs.includes(activeTab),
            icon: peteService.getPeteImage(),
            value: felinesToClaim === '...' ? '0' : toClaimsFelines,
            tooltipText: 'portfolio.tooltips.waves_to_claim_felines',
            title: 'portfolio.pete_to_claim',
        },
        {
            isVisible: felineTabs.includes(activeTab),
            value:
                felinesPeteProductionActive === '...'
                    ? felinesPeteProductionActive
                    : separateThousands(Number(stats.farmingPower.felines)),
            tooltipText: 'portfolio.tooltips.pete_farming_power',
            tooltipValues: { share: shareUserFelineFarmPower, globalTurtleFarmPower: globalFarmingPower.felines },
            icon: peteService.getPeteImage(),
            title: 'portfolio.farming_power',
        },
        {
            isVisible: !(
                turtleTabs.includes(activeTab) ||
                canineTabs.includes(activeTab) ||
                felineTabs.includes(activeTab) ||
                mutantTabs.includes(activeTab)
            ),
            icon: duckIcon,
            value: loaded ? `${items[Tabs.AllDucks].length}` : '...',
            tooltipText: 'portfolio.tooltips.ducks_count',
            title: 'portfolio.ducks_number',
        },
        {
            isVisible: !showDefault,
            icon: capitalizationIcon,
            value: getDuckPrice({ loaded, ducksPrice, items }),
            tooltipText: 'portfolio.tooltips.farm_capitalization',
            title: 'portfolio.ducks_price',
        },
        {
            isVisible: showDefault && !duckVeggFarmingTab.includes(activeTab) && !mutantTabs.includes(activeTab),
            icon: eggWithInfoIcon,
            value: ducksToClaim === '...' ? '0' : toClaimsDucks,
            tooltipText: 'portfolio.tooltips.egg_to_claim',
            title: 'portfolio.egg_to_claim',
        },
        {
            isVisible: showDefault && !duckVeggFarmingTab.includes(activeTab),
            value:
                ducksEggProductionActive === '...'
                    ? ducksEggProductionActive
                    : separateThousands(Number(ducksEggProductionActive)),
            tooltipText: 'portfolio.tooltips.farming_power',
            icon: eggIcon,
            title: 'portfolio.farming_power',
            tooltipValues: { perMonthProduction: ducksEggProduction, share: shareUserDuckFarmPower },
        },
        {
            isVisible: duckVeggFarmingTab.includes(activeTab),
            icon: veggWithInfoIcon,
            value: toClaimVegg === '...' ? null : toClaimVeggCalc,
            tooltipText: 'portfolio.tooltips.vegg_to_claim',
            title: 'portfolio.vegg_to_claim',
        },
        {
            isVisible: duckVeggFarmingTab.includes(activeTab),
            value:
                ducksEggProductionActive === '...'
                    ? userVeggFarmingPower
                    : separateThousands(Number(userVeggFarmingPower)),
            tooltipText: 'portfolio.tooltips.farming_power_vegg',
            icon: veggIcon,
            title: 'portfolio.farming_power',
            tooltipValues: {
                globalDuckFarmPowerVegg: globalFarmingPowerVegg,
                share: shareVeggFarmingPower.toFixed(2),
            },
        },
        {
            isVisible: mutantTabs.includes(activeTab),
            icon: mutantIcon,
            value: loaded ? `${items[Tabs.Mutants].length}` : '...',
            tooltipText: 'portfolio.tooltips.mutants_count',
            title: 'portfolio.mutants_number',
        },
        {
            isVisible: mutantTabs.includes(activeTab),
            icon: eggWithInfoIcon,
            value:
                allMutantsDataFarming.totalToClaim.EGG === 0
                    ? 0
                    : ((allMutantsDataFarming.totalToClaim.EGG / 1e8).toFixed(2) as unknown as number),
            tooltipText: 'portfolio.tooltips.egg_to_claim_mutant',
            title: 'portfolio.egg_to_claim',
        },
        {
            isVisible: mutantTabs.includes(activeTab),
            icon: veggWithInfoIcon,
            value:
                allMutantsDataFarming.totalToClaim.VEGG === 0
                    ? 0
                    : ((allMutantsDataFarming.totalToClaim.VEGG / 1e8).toFixed(2) as unknown as number),
            tooltipText: 'portfolio.tooltips.vegg_to_claim_mutant',
            title: 'portfolio.vegg_to_claim',
        },
        {
            isVisible: mutantTabs.includes(activeTab),
            icon: spiceIcon,
            value:
                allMutantsDataFarming.totalToClaim.SPICE === 0
                    ? 0
                    : ((allMutantsDataFarming.totalToClaim.SPICE / 1e8).toFixed(2) as unknown as number),
            tooltipText: 'portfolio.tooltips.spice_to_claim_mutant',
            title: 'portfolio.spice_to_claim',
        },
        {
            isVisible: mutantTabs.includes(activeTab),
            icon: feedIcon,
            value:
                allMutantsDataFarming.totalToClaim.FEED <= 0
                    ? 0
                    : Number(allMutantsDataFarming.totalToClaim.FEED.toFixed(2)),
            tooltipText: 'portfolio.tooltips.feed_to_claim_mutant',
            title: 'portfolio.feed_to_claim',
        },
    ];
};

export const getBoosters = ({ activeTab, accountBoosters }: TGetBoosters): TGetBooster[] => {
    const showDefault = !(
        turtleTabs.includes(activeTab) ||
        canineTabs.includes(activeTab) ||
        felineTabs.includes(activeTab)
    );

    const isMistletoed = canineTabs.includes(activeTab) || felineTabs.includes(activeTab);

    const isActiveBooster = accountBoosters.filter((booster) => booster === 'ART-XMISTL') as AccountBoosterType[];
    const boosters = accountBoosters
        ? accountBoosters.map((booster) => ({
              isVisible: (!!booster && isMistletoed && isActiveBooster.includes(booster)) || (!!booster && showDefault),
              tooltipText: `portfolio.tooltips.boosters.${booster.toLowerCase().replace('-', '_')}.description`,
              icon: artefactService.getItemImage(booster),
              title: `artefacts.types.${booster.toLowerCase().replace('-', '_')}.title`,
              tooltipValues: '',
          }))
        : [];

    return [...boosters];
};
