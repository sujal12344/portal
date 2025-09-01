import DECIMALS from '$shared/domain/decimals';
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
import st from '../UserData.module.scss';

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

export type TGetItem = {
    isVisible: boolean;
    icon: string;
    value: string | number;
    tooltipText: string;
    tooltipParams?: { [key: string]: string | number };
    title?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tooltipValues?: string | number | Record<string, any>;
    classNames?: string;
    titleParams?: Record<string, string | number>;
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
            if (nft.farmingParams?.globalFarmingPower != null) {
                acc.globalFarmingPower = nft.farmingParams.globalFarmingPower;
            }

            if (nft.onFarming && nft.type !== AnimalType.MUTANTS) {
                if (nft.farmingPower) {
                    acc.totalFarmingPower += nft.farmingPower;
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

    const mutantsFarmingPowerData = Object.entries(allMutantsDataFarming.userMutantsFarmingPower)
        .sort(([assetA], [assetB]) => assetA.localeCompare(assetB))
        .map(([asset, value]) => {
            const suffix = asset === 'PETE' || asset === 'PUZZLE' ? 'png' : 'svg';
            const assetName = asset === 'EGG' ? 'egg-with-info' : asset.toLowerCase();
            const icon = `/static/img/token/${assetName}.${suffix}`;
            return {
                isVisible: nftType === AnimalType.MUTANTS,
                value,
                tooltipText: 'tooltips.mutants_farming_power',
                tooltipParams: {
                    share: allMutantsDataFarming.userShareMutantsFarmingPower[asset],
                    globalMutantFarmPower: allMutantsDataFarming.globalMutantsFarmingPower[asset],
                    asset: asset === 'VEGG' ? 'vEGG' : asset,
                },
                icon,
                classNames: st.totalFP,
            };
        });
    //For the idiots that dont know feed limit has no 8 decimals and so line 158 will kill it, here it is.
    allMutantsDataFarming.totalToClaim['FEED'] = allMutantsDataFarming.totalToClaim['FEED'] * 1e8;
    const mutantsAssetsToClaimData = Object.entries(allMutantsDataFarming.totalToClaim)
        .sort(([assetA], [assetB]) => assetA.localeCompare(assetB))
        .map(([asset, value]) => {
            const suffix = asset === 'PETE' || asset === 'PUZZLE' ? 'png' : 'svg';
            const assetName = asset === 'EGG' ? 'egg-with-info' : asset.toLowerCase();
            const icon = `/static/img/token/${assetName}.${suffix}`;

            return {
                isVisible: nftType === AnimalType.MUTANTS,
                icon,
                value: allMutantsDataFarming.totalToClaim[asset] === 0 ? 0 : (value / 1e8).toFixed(2),
                tooltipText: 'tooltips.asset_to_claim_mutant',
                tooltipParams: { asset: asset === 'VEGG' ? 'vEGG' : asset },
                classNames: st.assets,
            };
        });

    return [
        {
            isVisible: nftType === PortfolioTabs.DUCKLING,
            icon: ducklingIcon,
            value: `${nfts.length}`,
            tooltipText: 'tooltips.ducklings_count',
            title: 'animals.ducklings',
        },
        {
            isVisible: nftType === PortfolioTabs.DUCKLING,
            icon: spiceIcon,
            value: `${totalFeedNeededDucklings.toFixed(2)}`,
            tooltipText: 'tooltips.total_feed_needed_text',
            title: 'tooltips.total_feed_needed',
        },
        {
            isVisible: nftType === AnimalType.TURTLES,
            icon: turtleIcon,
            value: `${nfts.length}`,
            tooltipText: 'tooltips.turtles_count',
            title: 'animals.turtles',
        },
        {
            isVisible: nftType === AnimalType.TURTLES,
            icon: spiceIcon,
            value: separateThousands(Number((availableToClaimTurtle / DECIMALS.SPICE).toFixed(2))),
            tooltipText: 'tooltips.spice_to_claim',
            title: 'asset_to_claim',
            titleParams: { asset: 'SPICE' },
        },
        {
            isVisible: nftType === AnimalType.TURTLES,
            value: separateThousands(Number(turtleData.totalFarmingPower)),
            tooltipText: 'tooltips.spice_farming_power',
            tooltipValues: { share: percentageTurtleUserFarm, globalTurtleFarmPower: turtleData.globalFarmingPower },
            icon: turtleSpiceIcon,
            title: 'farming_power',
        },
        {
            isVisible: nftType === AnimalType.CANINES,
            icon: canineIcon,
            value: nfts.length,
            tooltipText: 'tooltips.canines_count',
            title: 'animals.canines',
        },
        {
            isVisible: nftType === AnimalType.CANINES,
            icon: icoWaves,
            value: stats.toClaim.toFixed(2),
            tooltipText: 'tooltips.waves_to_claim_canines',
            title: 'asset_to_claim',
            titleParams: { asset: 'WAVES' },
        },
        {
            isVisible: nftType === AnimalType.CANINES,
            value: separateThousands(stats.totalFarmingPower),
            tooltipText: 'tooltips.waves_farming_power',
            tooltipValues: {
                share: percentageUserFarm,
                globalCanineFarmPower: stats.globalFarmingPower,
            },
            icon: icoWaves,
            title: 'farming_power',
        },
        {
            isVisible: nftType === AnimalType.FELINES,
            icon: felineIcon,
            value: nfts.length,
            tooltipText: 'tooltips.felines_count',
            title: 'animals.felines',
        },
        {
            isVisible: nftType === AnimalType.FELINES,
            icon: peteService.getPeteImage(),
            value: stats.toClaim.toFixed(2),
            tooltipText: 'tooltips.pete_to_claim_felines',
            title: 'asset_to_claim',
            titleParams: { asset: 'PETE' },
        },
        {
            isVisible: nftType === AnimalType.FELINES,
            value: separateThousands(stats.totalFarmingPower),
            tooltipText: 'tooltips.pete_farming_power',
            tooltipValues: { share: percentageUserFarm, globalFelineFarmPower: stats.globalFarmingPower },
            icon: peteService.getPeteImage(),
            title: 'farming_power',
        },
        {
            isVisible: nftType === AnimalType.EAGLES,
            icon: eagleIcon,
            value: nfts.length,
            tooltipText: 'tooltips.eagles_count',
            title: 'animals.eagles',
        },
        {
            isVisible: nftType === AnimalType.EAGLES,
            icon: puzzleIcon,
            value: stats.toClaim.toFixed(2),
            tooltipText: 'tooltips.puzzle_to_claim_eagles',
            title: 'asset_to_claim',
            titleParams: { asset: 'PUZZLE' },
        },
        {
            isVisible: nftType === AnimalType.EAGLES,
            value: separateThousands(stats.totalFarmingPower),
            tooltipText: 'tooltips.puzzle_farming_power',
            tooltipValues: { share: percentageUserFarm, globalEagleFarmPower: stats.globalFarmingPower },
            icon: puzzleIcon,
            title: 'farming_power',
        },
        {
            isVisible: nftType === AnimalType.DUCKS,
            icon: duckIcon,
            value: nfts.length,
            tooltipText: 'tooltips.ducks_count',
            title: 'ducks_number',
        },
        {
            isVisible: nftType === AnimalType.DUCKS && tab !== 'on-vegg-farming',
            icon: eggWithInfoIcon,
            value: stats.toClaim.toFixed(2),
            tooltipText: 'tooltips.egg_to_claim',
            title: 'asset_to_claim',
            titleParams: { asset: 'EGG' },
        },
        {
            isVisible: nftType === AnimalType.DUCKS && tab !== 'on-vegg-farming',
            value: separateThousands(ducksEggProduction),
            tooltipText: 'tooltips.farming_power',
            icon: eggIcon,
            title: 'farming_power',
            tooltipValues: { perMonthProduction: ducksEggProduction, share: percentageUserFarm },
        },
        {
            isVisible: tab === 'on-vegg-farming',
            icon: veggWithInfoIcon,
            value: toClaimVegg === '...' ? 0 : toClaimVegg,
            tooltipText: 'tooltips.vegg_to_claim',
            title: 'asset_to_claim',
            titleParams: { asset: 'vEGG' },
        },
        {
            isVisible: tab === 'on-vegg-farming',
            value: separateThousands(Number(veggFarmingPower)),
            tooltipText: 'tooltips.farming_power_vegg',
            icon: veggIcon,
            title: 'farming_power',
            tooltipValues: {
                globalDuckFarmPowerVegg: globalVeggFarmingPower,
                share: shareVeggFarmingPower.toFixed(2),
            },
        },
        {
            isVisible: nftType === AnimalType.MUTANTS,
            icon: mutantIcon,
            value: nfts.length,
            tooltipText: 'tooltips.mutants_count',
            title: 'mutants_number',
            classNames: st.count,
        },
        ...mutantsAssetsToClaimData,
        ...mutantsFarmingPowerData,
    ];
};
