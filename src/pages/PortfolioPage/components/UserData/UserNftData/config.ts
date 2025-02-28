import DECIMALS from '$shared/domain/decimals';
import feedIcon from '$/assets/svg/FEED.svg';
import duckIcon from '$/assets/svg/duck.svg';
import canineIcon from '$/assets/svg/canineIcon.svg';
import felineIcon from '$/assets/svg/felineIcon.svg';
import eagleIcon from '$/assets/svg/eagleIcon.svg';
import eggWithInfoIcon from '$/assets/svg/egg-with-info.svg';
import eggIcon from '$/assets/svg/egg.svg';
import mutantIcon from '$/assets/svg/mutantBreedingIcon.svg';
import spiceIcon from '$/assets/svg/spice.svg';
import turtleIcon from '$/assets/svg/turtles/turtle-icon.svg';
import turtleSpiceIcon from '$/assets/svg/turtles/turtle-spice.svg';
import veggWithInfoIcon from '$/assets/svg/vegg-with-info.svg';
import veggIcon from '$/assets/svg/vegg.svg';
import icoWaves from '$/assets/svg/waves.svg';
import peteService from '$/services/api/pete';
import puzzleIcon from '$/assets/svg/puzzle_logo.png';
import { fixFloat, separateThousands } from '$/utils/formatNumber';
import { allMutantFarmData } from '$/pages/PortfolioPage/utils/functions';
import { AnimalType } from '$shared/types/animals';
import ducklingIcon from '$/assets/svg/duckling.svg';
import { PortfolioTabs } from '$/pages/PortfolioPage/utils/types';

interface typeReward {
    SPICE: number;
    EGG: number;
    FEED: number;
    VEGG: number;
}

interface IGetItems {
    nfts: any[];
    nftType: string;
    tab: string;
    turtleData: {
        globalFarmingPower: number;
        totalFarmingPower: number;
    };
    availableToClaimTurtle: number;
}

type TGetItem = {
    isVisible: boolean;
    icon: string;
    value: string | number;
    tooltipText: string;
    title: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tooltipValues?: string | number | Record<string, any>;
};

type TotalStatsProps = {
    totalFarmingPower: 0;
    globalFarmingPower: 0;
    toClaim: 0;
    assetProduction: 0;
};

export const getItems = ({ nfts, nftType, tab, turtleData, availableToClaimTurtle }: IGetItems): TGetItem[] => {
    const percentageTurtleUserFarm = fixFloat((turtleData.totalFarmingPower / turtleData.globalFarmingPower) * 100, {
        maxDecimals: 2,
    });

    let toClaimVeggs = 0;
    let veggFarmingPower = 0;
    let globalVeggFarmingPower = 0;

    if (tab === 'on-vegg-farming') {
        nfts.filter((nft) => nft.onFarmingVegg).forEach((duck) => {
            if (duck.veggFarmingParams?.toClaim) {
                toClaimVeggs += duck.veggFarmingParams?.toClaim > 0 ? duck.veggFarmingParams.toClaim : 0;
            }
            if (duck.veggFarmingPower !== undefined) {
                veggFarmingPower += duck.veggFarmingPower;
            }
            if (duck.veggFarmingParams?.globalFarmingPower !== undefined && globalVeggFarmingPower === 0) {
                globalVeggFarmingPower = duck.veggFarmingParams.globalFarmingPower;
            }
        });
    }
    const allMutantsDataFarming = allMutantFarmData(nfts);
    const toClaimVegg = (Number(toClaimVeggs) / 1e8).toFixed(2);
    const shareVeggFarmingPower = (Number(veggFarmingPower) / Number(globalVeggFarmingPower)) * 100;
    const totalFeedNeededDucklings =
        nftType === PortfolioTabs.DUCKLING
            ? nfts.reduce((acc, nft) => {
                  const totalFeed = acc + (nft.feedNeeded - nft.growth);
                  return totalFeed;
              }, 0)
            : 0;
    const stats: TotalStatsProps = nfts.reduce(
        (acc, nft) => {
            if (nft.onFarming && nft.type !== AnimalType.MUTANTS) {
                if (nft.farmingPower) {
                    acc.totalFarmingPower += nft.farmingPower;
                }

                if (nft.farmingParams?.globalFarmingPower) {
                    acc.globalFarmingPower = nft.farmingParams.globalFarmingPower;
                }

                if (nft.farmingParams?.toClaim) {
                    acc.toClaim += fixFloat(nft.farmingParams.toClaim / 1e8, { maxDecimals: 2 });
                }

                if (nft.assetProduction != null && nft.type === AnimalType.DUCKS) {
                    acc.assetProduction += fixFloat(nft.eggProduction / 1e8, { maxDecimals: 2 });
                }
            }
            return acc;
        },
        {
            totalFarmingPower: 0,
            globalFarmingPower: 0,
            toClaim: 0,
            assetProduction: 0,
        },
    );
    const eggProductionTotal = 40 * 30.25;
    const percentageUserFarm =
        fixFloat((stats.totalFarmingPower * 100) / stats.globalFarmingPower, { maxDecimals: 2 }) || 0;
    const ducksEggProduction = percentageUserFarm
        ? fixFloat(stats.totalFarmingPower / (stats.globalFarmingPower / eggProductionTotal), { maxDecimals: 2 })
        : 0;

    return [
        {
            isVisible: nftType === PortfolioTabs.DUCKLING,
            icon: ducklingIcon,
            value: `${nfts.length}`,
            tooltipText: 'portfolio.tooltips.ducklings_count',
            title: 'animals.ducklings',
        },
        {
            isVisible: nftType === PortfolioTabs.DUCKLING,
            icon: spiceIcon,
            value: `${totalFeedNeededDucklings.toFixed(2)}`,
            tooltipText: 'portfolio.tooltips.total_feed_needed_text',
            title: 'portfolio.tooltips.total_feed_needed',
        },
        {
            isVisible: nftType === AnimalType.TURTLES,
            icon: turtleIcon,
            value: `${nfts.length}`,
            tooltipText: 'portfolio.tooltips.turtles_count',
            title: 'animals.turtles',
        },
        {
            isVisible: nftType === AnimalType.TURTLES,
            icon: spiceIcon,
            value: separateThousands(Number((availableToClaimTurtle / DECIMALS.SPICE).toFixed(2))),
            tooltipText: 'portfolio.tooltips.spice_to_claim',
            title: 'portfolio.spice_to_claim',
        },
        {
            isVisible: nftType === AnimalType.TURTLES,
            value: separateThousands(Number(turtleData.totalFarmingPower)),
            tooltipText: 'portfolio.tooltips.spice_farming_power',
            tooltipValues: { share: percentageTurtleUserFarm, globalTurtleFarmPower: turtleData.totalFarmingPower },
            icon: turtleSpiceIcon,
            title: 'portfolio.farming_power',
        },
        {
            isVisible: nftType === AnimalType.CANINES,
            icon: canineIcon,
            value: nfts.length,
            tooltipText: 'portfolio.tooltips.canines_count',
            title: 'animals.canines',
        },
        {
            isVisible: nftType === AnimalType.CANINES,
            icon: icoWaves,
            value: stats.toClaim.toFixed(2),
            tooltipText: 'portfolio.tooltips.waves_to_claim_canines',
            title: 'portfolio.waves_to_claim',
        },
        {
            isVisible: nftType === AnimalType.CANINES,
            value: separateThousands(stats.totalFarmingPower),
            tooltipText: 'portfolio.tooltips.waves_farming_power',
            tooltipValues: {
                share: percentageUserFarm,
                globalCanineFarmPower: stats.globalFarmingPower,
            },
            icon: icoWaves,
            title: 'portfolio.farming_power',
        },
        {
            isVisible: nftType === AnimalType.FELINES,
            icon: felineIcon,
            value: nfts.length,
            tooltipText: 'portfolio.tooltips.felines_count',
            title: 'animals.felines',
        },
        {
            isVisible: nftType === AnimalType.FELINES,
            icon: peteService.getPeteImage(),
            value: stats.toClaim.toFixed(2),
            tooltipText: 'portfolio.tooltips.pete_to_claim_felines',
            title: 'portfolio.pete_to_claim',
        },
        {
            isVisible: nftType === AnimalType.FELINES,
            value: separateThousands(stats.totalFarmingPower),
            tooltipText: 'portfolio.tooltips.pete_farming_power',
            tooltipValues: { share: percentageUserFarm, globalTurtleFarmPower: stats.globalFarmingPower },
            icon: peteService.getPeteImage(),
            title: 'portfolio.farming_power',
        },
        {
            isVisible: nftType === AnimalType.EAGLES,
            icon: eagleIcon,
            value: nfts.length,
            tooltipText: 'portfolio.tooltips.eagles_count',
            title: 'animals.eagles',
        },
        {
            isVisible: nftType === AnimalType.EAGLES,
            icon: puzzleIcon,
            value: stats.toClaim.toFixed(2),
            tooltipText: 'portfolio.tooltips.puzzle_to_claim_eagles',
            title: 'portfolio.puzzle_to_claim',
        },
        {
            isVisible: nftType === AnimalType.EAGLES,
            value: separateThousands(stats.totalFarmingPower),
            tooltipText: 'portfolio.tooltips.pete_farming_power',
            tooltipValues: { share: percentageUserFarm, globalTurtleFarmPower: stats.globalFarmingPower },
            icon: puzzleIcon,
            title: 'portfolio.farming_power',
        },
        {
            isVisible: nftType === AnimalType.DUCKS,
            icon: duckIcon,
            value: nfts.length,
            tooltipText: 'portfolio.tooltips.ducks_count',
            title: 'portfolio.ducks_number',
        },
        {
            isVisible: nftType === AnimalType.DUCKS && tab !== 'on-vegg-farming',
            icon: eggWithInfoIcon,
            value: stats.toClaim.toFixed(2),
            tooltipText: 'portfolio.tooltips.egg_to_claim',
            title: 'portfolio.egg_to_claim',
        },
        {
            isVisible: nftType === AnimalType.DUCKS && tab !== 'on-vegg-farming',
            value: separateThousands(ducksEggProduction),
            tooltipText: 'portfolio.tooltips.farming_power',
            icon: eggIcon,
            title: 'portfolio.farming_power',
            tooltipValues: { perMonthProduction: ducksEggProduction, share: percentageUserFarm },
        },
        {
            isVisible: tab === 'on-vegg-farming',
            icon: veggWithInfoIcon,
            value: toClaimVegg === '...' ? 0 : toClaimVegg,
            tooltipText: 'portfolio.tooltips.vegg_to_claim',
            title: 'portfolio.vegg_to_claim',
        },
        {
            isVisible: tab === 'on-vegg-farming',
            value: separateThousands(Number(veggFarmingPower)),
            tooltipText: 'portfolio.tooltips.farming_power_vegg',
            icon: veggIcon,
            title: 'portfolio.farming_power',
            tooltipValues: {
                globalDuckFarmPowerVegg: globalVeggFarmingPower,
                share: shareVeggFarmingPower.toFixed(2),
            },
        },
        {
            isVisible: nftType === AnimalType.MUTANTS,
            icon: mutantIcon,
            value: nfts.length,
            tooltipText: 'portfolio.tooltips.mutants_count',
            title: 'portfolio.mutants_number',
        },
        {
            isVisible: nftType === AnimalType.MUTANTS,
            icon: eggWithInfoIcon,
            value:
                allMutantsDataFarming.totalToClaim.EGG === 0
                    ? 0
                    : ((allMutantsDataFarming.totalToClaim.EGG / 1e8).toFixed(2) as unknown as number),
            tooltipText: 'portfolio.tooltips.egg_to_claim_mutant',
            title: 'portfolio.egg_to_claim',
        },
        {
            isVisible: nftType === AnimalType.MUTANTS,
            icon: veggWithInfoIcon,
            value:
                allMutantsDataFarming.totalToClaim.VEGG === 0
                    ? 0
                    : ((allMutantsDataFarming.totalToClaim.VEGG / 1e8).toFixed(2) as unknown as number),
            tooltipText: 'portfolio.tooltips.vegg_to_claim_mutant',
            title: 'portfolio.vegg_to_claim',
        },
        {
            isVisible: nftType === AnimalType.MUTANTS,
            icon: spiceIcon,
            value:
                allMutantsDataFarming.totalToClaim.SPICE === 0
                    ? 0
                    : ((allMutantsDataFarming.totalToClaim.SPICE / 1e8).toFixed(2) as unknown as number),
            tooltipText: 'portfolio.tooltips.spice_to_claim_mutant',
            title: 'portfolio.spice_to_claim',
        },
        {
            isVisible: nftType === AnimalType.MUTANTS,
            icon: feedIcon,
            value:
                allMutantsDataFarming.totalToClaim.FEED <= 0 ? 0 : Math.floor(allMutantsDataFarming.totalToClaim.FEED),
            tooltipText: 'portfolio.tooltips.feed_to_claim_mutant',
            title: 'portfolio.feed_to_claim',
        },
        {
            isVisible: nftType === AnimalType.MUTANTS,
            value: allMutantsDataFarming.userMutantsFarmingPower,
            tooltipText: 'portfolio.tooltips.mutants_farming_power',
            tooltipValues: {
                share: allMutantsDataFarming.userShareMutantsFarmingPower,
                globalTurtleFarmPower: allMutantsDataFarming.globalMutantsFarmingPower,
            },
            icon: mutantIcon,
            title: 'portfolio.farming_power',
        },
    ];
};
